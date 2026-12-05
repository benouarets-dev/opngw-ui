"use client"

import { CrownIcon, GitMergeIcon, XIcon } from "lucide-react"
import * as React from "react"

import {
  type CrmObjectType,
  type CrmUser,
  fill,
  formatDate,
  formatPercent,
  mergeLabels,
} from "@/components/opngw/crm"
import { RecordAvatar } from "@/components/opngw/crm-badges"
import {
  formatPropertyValue,
  type PropertyDef,
} from "@/components/opngw/crm-properties-panel"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** A record that takes part in a merge. */
export interface DuplicateRecord {
  id: string
  name: string
  /** E-mail or domain, for the avatar. */
  email?: string
  subtitle?: string
  createdAt?: string
  values: Record<string, unknown>
  /** Shown as context: activities, deals… */
  stats?: { label: string; value: number }[]
}

/** What `onMerge` receives. */
export interface MergeResult {
  /** The record that survives. */
  primaryId: string
  /** The records merged into it (deleted afterwards). */
  mergedIds: string[]
  /** The chosen value per property. */
  values: Record<string, unknown>
}

/** The texts of the merge view. */
export interface DuplicateMergeLabels {
  title: string
  description: string
  property: string
  /** `{name}`. */
  keep: string
  primary: string
  makePrimary: string
  created: string
  onlyConflicts: string
  /** `{count}` conflicts. */
  conflicts: string
  combine: string
  empty: string
  result: string
  /** `{count}` records into `{name}`. */
  merge: string
  kept: string
  cancel: string
  /** `{name}`: choose the value of this record for `{property}`. */
  choose: string
  noConflicts: string
  yes: string
  no: string
}

export const DUPLICATE_MERGE_LABELS: DuplicateMergeLabels = {
  title: "Merge records",
  description:
    "Pick the value to keep for each property. The primary record survives; the others are merged into it.",
  property: "Property",
  keep: "Keep {name}",
  primary: "Primary",
  makePrimary: "Make primary",
  created: "Created {date}",
  onlyConflicts: "Only differing values",
  conflicts: "{count} differing properties",
  combine: "Combine all",
  empty: "—",
  result: "Merged record",
  merge: "Merge {count} records",
  kept: "Activities, notes, tasks and associations of every record are kept on the merged record.",
  cancel: "Cancel",
  choose: "Use {property} from {name}",
  noConflicts: "All values are the same.",
  yes: "Yes",
  no: "No",
}

const same = (a: unknown, b: unknown) =>
  JSON.stringify(a ?? null) === JSON.stringify(b ?? null)
const isEmpty = (v: unknown) =>
  v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length)

/**
 * The merge view of duplicates (HubSpot / Salesforce merge): two or three records side by side
 * with their name, created date and stats, one row per property with a radio per record to pick
 * the surviving value (conflicts highlighted, "combine all" for multi-select values), the choice
 * of the primary record, a live preview of the merged record and the merge button.
 *
 * Defaults pick the primary's value, or the first non-empty one. Variants: `layout` "columns"
 * (side by side) or "stacked" (one card per property, for narrow screens); `onlyConflicts`.
 */
export function DuplicateMerge({
  type,
  records,
  properties,
  defaultPrimaryId,
  onMerge,
  onCancel,
  users = [],
  layout = "columns",
  defaultOnlyConflicts = false,
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: {
  type: CrmObjectType
  /** Two or three records. */
  records: DuplicateRecord[]
  properties: PropertyDef[]
  defaultPrimaryId?: string
  onMerge: (result: MergeResult) => void
  onCancel?: () => void
  users?: CrmUser[]
  layout?: "columns" | "stacked"
  defaultOnlyConflicts?: boolean
  locale?: string
  currency?: string
  labels?: Partial<DuplicateMergeLabels>
  className?: string
}) {
  const labels = mergeLabels(DUPLICATE_MERGE_LABELS, custom)
  const [primaryId, setPrimaryId] = React.useState(
    defaultPrimaryId ?? records[0]?.id ?? ""
  )
  const [only, setOnly] = React.useState(defaultOnlyConflicts)
  // The chosen source per property: a record id, or "combine".
  const [choice, setChoice] = React.useState<Record<string, string>>({})
  const fmt = { locale, currency, users, yes: labels.yes, no: labels.no }
  const primary = records.find((r) => r.id === primaryId) ?? records[0]!

  const sourceOf = (key: string) => {
    if (choice[key]) return choice[key]!
    if (!isEmpty(primary.values[key])) return primary.id
    return records.find((r) => !isEmpty(r.values[key]))?.id ?? primary.id
  }
  const valueOf = (def: PropertyDef) => {
    const source = sourceOf(def.key)
    if (source === "combine")
      return [
        ...new Set(
          records.flatMap((r) =>
            Array.isArray(r.values[def.key])
              ? (r.values[def.key] as string[])
              : []
          )
        ),
      ]
    return records.find((r) => r.id === source)?.values[def.key]
  }
  const conflicts = properties.filter((p) => {
    const vals = records.map((r) => r.values[p.key]).filter((v) => !isEmpty(v))
    return vals.some((v) => !same(v, vals[0]))
  })
  const conflictKeys = new Set(conflicts.map((c) => c.key))
  const rows = only ? conflicts : properties
  const merged = Object.fromEntries(properties.map((p) => [p.key, valueOf(p)]))

  const show = (def: PropertyDef, v: unknown) =>
    formatPropertyValue(def, v, fmt) || (
      <span className="text-muted-foreground">{labels.empty}</span>
    )

  const radio = (def: PropertyDef, r: DuplicateRecord) => {
    const selected = sourceOf(def.key) === r.id
    const v = r.values[def.key]
    return (
      <label
        className={cn(
          "flex min-h-9 cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 text-sm",
          selected &&
            conflictKeys.has(def.key) &&
            "bg-primary/10 ring-1 ring-primary/40",
          isEmpty(v) && "cursor-default"
        )}
      >
        <input
          type="radio"
          name={`merge-${def.key}`}
          className="mt-0.5 accent-primary"
          checked={selected}
          disabled={isEmpty(v) && !selected}
          aria-label={fill(labels.choose, {
            property: def.label,
            name: r.name,
          })}
          onChange={() => setChoice((c) => ({ ...c, [def.key]: r.id }))}
        />
        <span className="min-w-0 break-words">{show(def, v)}</span>
      </label>
    )
  }

  const head = (r: DuplicateRecord) => (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <RecordAvatar type={type} name={r.name} email={r.email} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{r.name}</p>
          {r.subtitle && (
            <p className="truncate text-xs text-muted-foreground">
              {r.subtitle}
            </p>
          )}
        </div>
      </div>
      {r.createdAt && (
        <p className="text-xs text-muted-foreground">
          {fill(labels.created, { date: formatDate(r.createdAt, locale) })}
        </p>
      )}
      {r.stats && (
        <p className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
          {r.stats.map((s) => (
            <span key={s.label}>
              <span className="font-medium text-foreground tabular-nums">
                {s.value}
              </span>{" "}
              {s.label}
            </span>
          ))}
        </p>
      )}
      {r.id === primary.id ? (
        <span className="inline-flex w-fit items-center gap-1 rounded-full bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">
          <CrownIcon className="size-3" />
          {labels.primary}
        </span>
      ) : (
        <Button
          variant="outline"
          size="xs"
          className="w-fit"
          onClick={() => setPrimaryId(r.id)}
        >
          <CrownIcon />
          {labels.makePrimary}
        </Button>
      )}
    </div>
  )

  return (
    <section
      data-slot="duplicate-merge"
      className={cn("flex flex-col gap-4", className)}
    >
      <header className="flex flex-wrap items-start gap-3">
        <div className="flex-1">
          <h2 className="text-base font-semibold">{labels.title}</h2>
          <p className="text-sm text-muted-foreground">{labels.description}</p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <Switch checked={only} onCheckedChange={setOnly} />
          {labels.onlyConflicts}
        </label>
      </header>
      <p className="text-sm" role="status">
        {conflicts.length
          ? fill(labels.conflicts, { count: conflicts.length })
          : labels.noConflicts}
      </p>
      {layout === "columns" ? (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full table-fixed text-sm">
            <colgroup>
              <col className="w-40" />
              {records.map((r) => (
                <col key={r.id} />
              ))}
              <col />
            </colgroup>
            <thead>
              <tr className="border-b align-top">
                <th
                  scope="col"
                  className="px-3 py-3 text-left text-xs font-medium text-muted-foreground"
                >
                  {labels.property}
                </th>
                {records.map((r) => (
                  <th
                    key={r.id}
                    scope="col"
                    className={cn(
                      "px-3 py-3 text-left font-normal",
                      r.id === primary.id && "bg-warning/5"
                    )}
                  >
                    {head(r)}
                  </th>
                ))}
                <th
                  scope="col"
                  className="bg-muted/50 px-3 py-3 text-left text-sm font-semibold"
                >
                  <span className="flex items-center gap-1.5">
                    <GitMergeIcon className="size-4" />
                    {labels.result}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((def) => (
                <tr
                  key={def.key}
                  data-conflict={conflictKeys.has(def.key) || undefined}
                  className="align-top"
                >
                  <th
                    scope="row"
                    className="px-3 py-2 text-left text-xs font-medium text-muted-foreground"
                  >
                    {def.label}
                    {conflictKeys.has(def.key) && (
                      <span
                        aria-hidden
                        className="ml-1 inline-block size-1.5 rounded-full bg-warning align-middle"
                      />
                    )}
                  </th>
                  {records.map((r) => (
                    <td
                      key={r.id}
                      className={cn(
                        "px-1.5 py-1",
                        r.id === primary.id && "bg-warning/5"
                      )}
                    >
                      {radio(def, r)}
                    </td>
                  ))}
                  <td className="bg-muted/50 px-3 py-2">
                    <span className="break-words">
                      {show(def, merged[def.key])}
                    </span>
                    {def.type === "multi-select" &&
                      conflictKeys.has(def.key) && (
                        <label className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <input
                            type="radio"
                            name={`merge-${def.key}`}
                            className="accent-primary"
                            checked={sourceOf(def.key) === "combine"}
                            onChange={() =>
                              setChoice((c) => ({ ...c, [def.key]: "combine" }))
                            }
                          />
                          {labels.combine}
                        </label>
                      )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {records.map((r) => (
              <div
                key={r.id}
                className={cn(
                  "rounded-xl border bg-card p-3",
                  r.id === primary.id && "border-warning/50"
                )}
              >
                {head(r)}
              </div>
            ))}
          </div>
          {rows.map((def) => (
            <fieldset
              key={def.key}
              className="min-w-0 rounded-xl border bg-card p-3"
            >
              <legend className="px-1 text-xs font-medium text-muted-foreground">
                {def.label}
              </legend>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-1 sm:grid-cols-3">
                {records.map((r) => (
                  <div key={r.id} className="flex min-w-0 items-center gap-1">
                    <RecordAvatar
                      type={type}
                      name={r.name}
                      email={r.email}
                      size="xs"
                    />
                    <div className="min-w-0 flex-1">{radio(def, r)}</div>
                  </div>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      )}
      <footer className="flex flex-wrap items-center gap-3 rounded-xl border bg-muted/40 px-4 py-3">
        <p className="flex-1 text-sm text-muted-foreground">{labels.kept}</p>
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            <XIcon />
            {labels.cancel}
          </Button>
        )}
        <Button
          onClick={() =>
            onMerge({
              primaryId: primary.id,
              mergedIds: records
                .filter((r) => r.id !== primary.id)
                .map((r) => r.id),
              values: merged,
            })
          }
        >
          <GitMergeIcon />
          {fill(labels.merge, { count: records.length })}
        </Button>
      </footer>
    </section>
  )
}

/** A detected pair (or group) of duplicates with a confidence and the reason. */
export interface DuplicateCandidate {
  id: string
  records: { id: string; name: string; email?: string; subtitle?: string }[]
  /** 0–1. */
  confidence: number
  /** "Same email", "Similar name and same company". */
  reason: string
}

/** The texts of the duplicates list. */
export interface DuplicateListLabels {
  title: string
  review: string
  dismiss: string
  confidence: string
  empty: string
}

export const DUPLICATE_LIST_LABELS: DuplicateListLabels = {
  title: "Possible duplicates",
  review: "Review",
  dismiss: "Not a duplicate",
  confidence: "Match",
  empty: "No duplicates found.",
}

/** The queue of detected duplicates (HubSpot "Manage duplicates"): review a group or dismiss it. */
export function DuplicateList({
  type,
  candidates,
  onReview,
  onDismiss,
  locale = "en-US",
  labels: custom,
  className,
}: {
  type: CrmObjectType
  candidates: DuplicateCandidate[]
  onReview: (id: string) => void
  onDismiss?: (id: string) => void
  locale?: string
  labels?: Partial<DuplicateListLabels>
  className?: string
}) {
  const labels = { ...DUPLICATE_LIST_LABELS, ...custom }
  if (!candidates.length)
    return (
      <p
        className={cn(
          "rounded-xl border border-dashed py-8 text-center text-sm text-muted-foreground",
          className
        )}
      >
        {labels.empty}
      </p>
    )
  return (
    <ul
      data-slot="duplicate-list"
      aria-label={labels.title}
      className={cn("divide-y rounded-xl border bg-card", className)}
    >
      {candidates.map((c) => (
        <li
          key={c.id}
          className="flex flex-wrap items-center gap-3 px-3 py-2.5"
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
            {c.records.map((r) => (
              <span key={r.id} className="flex min-w-0 items-center gap-2">
                <RecordAvatar
                  type={type}
                  name={r.name}
                  email={r.email}
                  size="sm"
                />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">
                    {r.name}
                  </span>
                  {r.subtitle && (
                    <span className="block truncate text-xs text-muted-foreground">
                      {r.subtitle}
                    </span>
                  )}
                </span>
              </span>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">{c.reason}</span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
              c.confidence >= 0.9
                ? "bg-success/10 text-success"
                : c.confidence >= 0.7
                  ? "bg-warning/10 text-warning"
                  : "bg-muted"
            )}
          >
            {labels.confidence} {formatPercent(c.confidence, locale)}
          </span>
          {onDismiss && (
            <Button variant="ghost" size="sm" onClick={() => onDismiss(c.id)}>
              {labels.dismiss}
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => onReview(c.id)}>
            <GitMergeIcon />
            {labels.review}
          </Button>
        </li>
      ))}
    </ul>
  )
}
