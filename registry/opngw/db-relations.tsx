"use client"

import { ArrowUpRightIcon, CornerUpLeftIcon, NetworkIcon } from "lucide-react"
import * as React from "react"

import { type FilterGroup, filterId } from "@/components/opngw/db-filter-bar"
import {
  formatValue,
  type StudioRelation,
  type StudioRow,
  type StudioSchema,
  tableRelations,
} from "@/components/opngw/db-grid"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** The texts of the relations. */
export interface DbRelationsLabels {
  title: string
  belongsTo: string
  hasMany: string
  none: string
  /** `{table}`. */
  open: string
  failed: string
  noValue: string
}

export const DB_RELATIONS_LABELS: DbRelationsLabels = {
  title: "Relations",
  belongsTo: "Belongs to",
  hasMany: "Has many",
  none: "This table has no relations.",
  open: "Open in {table}",
  failed: "Could not count",
  noValue: "NULL",
}

/** Where a relation leads: the related table and a filter for the related rows. */
export interface DbRelationTarget {
  relation: StudioRelation
  table: string
  filter: FilterGroup
}

/** The filter that selects the rows a relation of `row` leads to. */
export function relationFilter(
  relation: StudioRelation,
  row: StudioRow
): FilterGroup {
  return {
    id: "root",
    combinator: "and",
    items: relation.columns.map((column, i) => {
      const value = row[column]
      return value === null || value === undefined
        ? {
            id: filterId(),
            column: relation.targetColumns[i],
            operator: "is_null" as const,
            value: "",
          }
        : {
            id: filterId(),
            column: relation.targetColumns[i],
            operator: "eq" as const,
            value: formatValue(value),
          }
    }),
  }
}

type Count = { count: number } | { error: true }

function Counted({
  promise,
  labels,
  locale,
}: {
  promise: Promise<Count>
  labels: DbRelationsLabels
  locale: string
}) {
  const result = React.use(promise)
  if ("error" in result)
    return (
      <Badge variant="destructive" className="font-normal">
        {labels.failed}
      </Badge>
    )
  return (
    <Badge variant="secondary" className="font-mono tabular-nums">
      {result.count.toLocaleString(locale ?? "en-US")}
    </Badge>
  )
}

/**
 * The relations of one row, as in Prisma Studio's relation cells: what it belongs to (the
 * referenced row, by its key) and what it has many of, each with the number of related rows
 * from `onCount` (loaded lazily, one Suspense per relation). A click opens the related rows:
 * `onOpen` gets the table and a ready filter (`relationFilter`), or `hrefFor` makes it a link.
 * Relations come from `schema.relations` or the foreign keys.
 */
export function DbRelations({
  schema,
  table,
  row,
  onCount,
  onOpen,
  hrefFor,
  version = 0,
  locale = "en-US",
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  schema: StudioSchema
  table: string
  row: StudioRow
  /** The number of rows a `many` relation of the row has. */
  onCount?: (relation: StudioRelation, row: StudioRow) => Promise<number>
  /** Opens the related rows. */
  onOpen?: (target: DbRelationTarget) => void
  /** A URL of the related rows; renders links with `linkAs`. */
  hrefFor?: (target: DbRelationTarget) => string
  /** Change it to count again (after a commit). */
  version?: number | string
  /** Locale of the counts' number format. */
  locale?: string
  labels?: Partial<DbRelationsLabels>
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...DB_RELATIONS_LABELS, ...custom }
  const [cache] = React.useState(() => new Map<string, Promise<Count>>())
  const relations = tableRelations(schema, table)
  const count = (relation: StudioRelation) => {
    if (!onCount) return null
    const key = `${version}|${table}|${relation.name}|${JSON.stringify(
      relation.columns.map((c) => row[c] ?? null)
    )}`
    let promise = cache.get(key)
    if (!promise) {
      promise = onCount(relation, row).then(
        (n) => ({ count: n }),
        () => ({ error: true as const })
      )
      cache.set(key, promise)
    }
    return promise
  }
  if (relations.length === 0)
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        {labels.none}
      </p>
    )
  const groups = [
    { kind: "one" as const, title: labels.belongsTo, icon: CornerUpLeftIcon },
    { kind: "many" as const, title: labels.hasMany, icon: NetworkIcon },
  ]
  return (
    <section
      data-slot="db-relations"
      aria-label={labels.title}
      className={cn("flex flex-col gap-4", className)}
    >
      {groups.map(({ kind, title, icon: Icon }) => {
        const list = relations.filter((r) => r.kind === kind)
        if (list.length === 0) return null
        return (
          <div key={kind} className="flex flex-col gap-1.5">
            <h3 className="text-xs font-medium text-muted-foreground">
              {title}
            </h3>
            <ul className="flex flex-col divide-y rounded-lg border">
              {list.map((relation) => {
                const target: DbRelationTarget = {
                  relation,
                  table: relation.target,
                  filter: relationFilter(relation, row),
                }
                const keyText = relation.columns
                  .map((c) =>
                    row[c] === null || row[c] === undefined
                      ? labels.noValue
                      : formatValue(row[c])
                  )
                  .join(", ")
                const missing = relation.columns.some(
                  (c) => row[c] === null || row[c] === undefined
                )
                const promise = kind === "many" ? count(relation) : null
                const content = (
                  <>
                    <Icon className="size-4 shrink-0 text-muted-foreground" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-mono text-sm">
                        {relation.name}
                      </span>
                      <span className="truncate font-mono text-xs text-muted-foreground">
                        {relation.target}.{relation.targetColumns.join(", ")} ={" "}
                        {keyText}
                      </span>
                    </span>
                    {promise && (
                      <React.Suspense
                        fallback={<Skeleton className="h-5 w-8 rounded-full" />}
                      >
                        <Counted
                          promise={promise}
                          labels={labels}
                          locale={locale}
                        />
                      </React.Suspense>
                    )}
                    <ArrowUpRightIcon className="size-4 shrink-0 text-muted-foreground" />
                  </>
                )
                const label = labels.open.replaceAll("{table}", relation.target)
                const itemClass =
                  "flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
                return (
                  <li key={relation.name}>
                    {kind === "one" && missing ? (
                      <div className={cn(itemClass, "opacity-60")}>
                        {content}
                      </div>
                    ) : hrefFor ? (
                      <LinkAs
                        href={hrefFor(target)}
                        aria-label={`${relation.name}: ${label}`}
                        className={itemClass}
                        onClick={
                          onOpen
                            ? (event: React.MouseEvent) => {
                                event.preventDefault()
                                onOpen(target)
                              }
                            : undefined
                        }
                      >
                        {content}
                      </LinkAs>
                    ) : (
                      <button
                        type="button"
                        aria-label={`${relation.name}: ${label}`}
                        onClick={() => onOpen?.(target)}
                        className={itemClass}
                      >
                        {content}
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </section>
  )
}
