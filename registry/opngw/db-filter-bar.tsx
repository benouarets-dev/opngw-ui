"use client"

import {
  ArrowDownIcon,
  ArrowUpIcon,
  FilterIcon,
  ListPlusIcon,
  PlusIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  columnKind,
  type DbGridSort,
  formatValue,
  type StudioColumn,
  type StudioRow,
  type StudioTable,
  type StudioValue,
} from "@/components/opngw/db-grid"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------------------------------
 * The query model
 * -----------------------------------------------------------------------------------------------*/

/** A comparison of a condition. */
export type FilterOperator =
  | "eq"
  | "ne"
  | "lt"
  | "lte"
  | "gt"
  | "gte"
  | "contains"
  | "not_contains"
  | "starts_with"
  | "ends_with"
  | "in"
  | "not_in"
  | "is_null"
  | "is_not_null"

/** One condition: `value` as typed (`in` takes a comma-separated list). */
export interface FilterCondition {
  id: string
  column: string
  operator: FilterOperator
  value: string
}

/** Conditions and nested groups joined by AND or OR. */
export interface FilterGroup {
  id: string
  combinator: "and" | "or"
  items: (FilterCondition | FilterGroup)[]
}

/** What the studio asks for: a filter and a sort. */
export interface DbQuery {
  filter: FilterGroup
  sort: DbGridSort[]
}

/** A condition as a plain object (`filterToObject`). */
export interface PlainCondition {
  column: string
  op: FilterOperator
  value?: string
}

/** A filter as a plain object: `{ and: [...] }` or `{ or: [...] }`, nestable. */
export type PlainFilter =
  | { and: (PlainCondition | PlainFilter)[] }
  | { or: (PlainCondition | PlainFilter)[] }

let sequence = 0
/** A new id for a condition or group. */
export function filterId(): string {
  sequence += 1
  return `f${sequence}`
}

/** An empty filter (no conditions, AND). */
export function emptyFilter(): FilterGroup {
  return { id: "root", combinator: "and", items: [] }
}

/** No filter, no sort. */
export const EMPTY_QUERY: DbQuery = {
  filter: { id: "root", combinator: "and", items: [] },
  sort: [],
}

export function isGroup(
  item: FilterCondition | FilterGroup
): item is FilterGroup {
  return "items" in item
}

const NO_VALUE: FilterOperator[] = ["is_null", "is_not_null"]

/** The operators that fit a column. */
export function operatorsFor(column: StudioColumn): FilterOperator[] {
  const nulls: FilterOperator[] = column.nullable
    ? ["is_null", "is_not_null"]
    : []
  switch (columnKind(column)) {
    case "boolean":
      return ["eq", "ne", ...nulls]
    case "enum":
    case "uuid":
      return ["eq", "ne", "in", "not_in", ...nulls]
    case "number":
    case "date":
    case "datetime":
    case "time":
      return ["eq", "ne", "lt", "lte", "gt", "gte", "in", "not_in", ...nulls]
    case "json":
    case "blob":
      return ["contains", "not_contains", ...nulls]
    default:
      return [
        "eq",
        "ne",
        "contains",
        "not_contains",
        "starts_with",
        "ends_with",
        "in",
        "not_in",
        "lt",
        "gt",
        ...nulls,
      ]
  }
}

/** The number of conditions in a filter, nested ones included. */
/** A condition that still waits for its value (left out when filtering). */
export function isIncomplete(condition: FilterCondition): boolean {
  return !NO_VALUE.includes(condition.operator) && condition.value.trim() === ""
}

export function countConditions(group: FilterGroup): number {
  return group.items.reduce(
    (sum, item) => sum + (isGroup(item) ? countConditions(item) : 1),
    0
  )
}

/** A filter as a plain object without ids (to store or send). */
export function filterToObject(group: FilterGroup): PlainFilter {
  const items = group.items.map((item) =>
    isGroup(item)
      ? filterToObject(item)
      : NO_VALUE.includes(item.operator)
        ? { column: item.column, op: item.operator }
        : { column: item.column, op: item.operator, value: item.value }
  )
  return group.combinator === "or" ? { or: items } : { and: items }
}

/** A plain object back into a filter (ids are new). */
export function filterFromObject(
  plain: PlainFilter | null | undefined,
  id = "root"
): FilterGroup {
  if (!plain || typeof plain !== "object") return emptyFilter()
  const combinator = "or" in plain ? "or" : "and"
  const list = ("or" in plain ? plain.or : plain.and) ?? []
  return {
    id,
    combinator,
    items: list.flatMap((item): (FilterCondition | FilterGroup)[] => {
      if (!item || typeof item !== "object") return []
      if ("and" in item || "or" in item)
        return [filterFromObject(item, filterId())]
      if (typeof item.column !== "string" || typeof item.op !== "string")
        return []
      return [
        {
          id: filterId(),
          column: item.column,
          operator: item.op,
          value: item.value ?? "",
        },
      ]
    }),
  }
}

/**
 * Writes a query into URL search params: `<prefix>where` (the plain filter as JSON, left out
 * when empty) and `<prefix>sort` (`name,-created_at`).
 */
export function queryToSearchParams(
  query: DbQuery,
  params: URLSearchParams = new URLSearchParams(),
  prefix = ""
): URLSearchParams {
  params.delete(`${prefix}where`)
  params.delete(`${prefix}sort`)
  if (countConditions(query.filter) > 0)
    params.set(`${prefix}where`, JSON.stringify(filterToObject(query.filter)))
  if (query.sort.length > 0)
    params.set(
      `${prefix}sort`,
      query.sort
        .map((s) => (s.direction === "desc" ? `-${s.column}` : s.column))
        .join(",")
    )
  return params
}

/** Reads a query from URL search params written by `queryToSearchParams`. */
export function queryFromSearchParams(
  params: URLSearchParams | { get(name: string): string | null },
  prefix = ""
): DbQuery {
  let filter = emptyFilter()
  const where = params.get(`${prefix}where`)
  if (where) {
    try {
      filter = filterFromObject(JSON.parse(where) as PlainFilter)
    } catch {
      filter = emptyFilter()
    }
  }
  const sort: DbGridSort[] = (params.get(`${prefix}sort`) ?? "")
    .split(",")
    .filter(Boolean)
    .map((part) =>
      part.startsWith("-")
        ? { column: part.slice(1), direction: "desc" }
        : { column: part, direction: "asc" }
    )
  return { filter, sort }
}

function coerce(text: string, column: StudioColumn | undefined): StudioValue {
  const kind = column ? columnKind(column) : "text"
  if (kind === "number" && /^-?\d+(\.\d+)?$/.test(text.trim()))
    return Number(text.trim())
  if (kind === "boolean") return text === "true" || text === "1"
  return text
}

function compareValues(
  a: StudioValue | undefined,
  b: StudioValue | undefined
): number {
  if (a === null || a === undefined)
    return b === null || b === undefined ? 0 : 1
  if (b === null || b === undefined) return -1
  if (typeof a === "number" && typeof b === "number") return a - b
  if (typeof a === "boolean" && typeof b === "boolean")
    return Number(a) - Number(b)
  return formatValue(a).localeCompare(formatValue(b), undefined, {
    numeric: true,
  })
}

function matchesCondition(
  row: StudioRow,
  condition: FilterCondition,
  column: StudioColumn | undefined
): boolean {
  const value = row[condition.column]
  const isNull = value === null || value === undefined
  if (condition.operator === "is_null") return isNull
  if (condition.operator === "is_not_null") return !isNull
  if (isNull) return false
  const target = coerce(condition.value, column)
  const text = formatValue(value).toLowerCase()
  const needle = condition.value.toLowerCase()
  const list = condition.value.split(",").map((v) => coerce(v.trim(), column))
  switch (condition.operator) {
    case "eq":
      return compareValues(value, target) === 0
    case "ne":
      return compareValues(value, target) !== 0
    case "lt":
      return compareValues(value, target) < 0
    case "lte":
      return compareValues(value, target) <= 0
    case "gt":
      return compareValues(value, target) > 0
    case "gte":
      return compareValues(value, target) >= 0
    case "contains":
      return text.includes(needle)
    case "not_contains":
      return !text.includes(needle)
    case "starts_with":
      return text.startsWith(needle)
    case "ends_with":
      return text.endsWith(needle)
    case "in":
      return list.some((item) => compareValues(value, item) === 0)
    case "not_in":
      return !list.some((item) => compareValues(value, item) === 0)
  }
}

/** Whether a row matches a filter (in-memory: mocks, tests, client-side filtering). */
export function matchesFilter(
  row: StudioRow,
  group: FilterGroup,
  table: StudioTable
): boolean {
  const items = group.items.filter(
    (item) =>
      isGroup(item) ||
      (!isIncomplete(item) && table.columns.some((c) => c.name === item.column))
  )
  // An empty group says nothing: left out of its parent, true on its own.
  const live = (item: FilterCondition | FilterGroup): boolean =>
    isGroup(item) ? item.items.some(live) : !isIncomplete(item)
  const used = items.filter(live)
  if (used.length === 0) return true
  const test = (item: FilterCondition | FilterGroup) =>
    isGroup(item)
      ? matchesFilter(row, item, table)
      : matchesCondition(
          row,
          item,
          table.columns.find((c) => c.name === item.column)
        )
  return group.combinator === "or" ? used.some(test) : used.every(test)
}

/** Sorts rows by a sort (NULL last); a new array. */
export function sortRows(rows: StudioRow[], sort: DbGridSort[]): StudioRow[] {
  if (sort.length === 0) return rows
  return [...rows].sort((a, b) => {
    for (const s of sort) {
      const result = compareValues(a[s.column], b[s.column])
      if (result !== 0) return s.direction === "desc" ? -result : result
    }
    return 0
  })
}

/**
 * A query as SQL for Strata's dialects: a `WHERE` condition (empty without conditions), an
 * `ORDER BY` list (empty without sort) and the bound parameters, `?` for SQLite and `$n` for
 * PostgreSQL (numbered from `firstParam`). Unknown columns are left out, identifiers quoted.
 */
export function queryToSql(
  query: DbQuery,
  table: StudioTable,
  dialect: "sqlite" | "postgres",
  firstParam = 1
): { where: string; orderBy: string; params: unknown[] } {
  const params: unknown[] = []
  const q = (name: string) => `"${name.replaceAll('"', '""')}"`
  const bind = (value: unknown) => {
    params.push(value)
    return dialect === "postgres" ? `$${firstParam + params.length - 1}` : "?"
  }
  const like = (pattern: string) =>
    bind(pattern.replace(/[\\%_]/g, (c) => `\\${c}`))
  const condition = (c: FilterCondition): string | null => {
    const column = table.columns.find((col) => col.name === c.column)
    if (!column || isIncomplete(c)) return null
    const name = q(column.name)
    const kind = columnKind(column)
    const value = (text: string) => {
      const v = coerce(text, column)
      return dialect === "sqlite" && typeof v === "boolean" ? Number(v) : v
    }
    const text = dialect === "postgres" ? `${name}::text` : name
    const ilike = dialect === "postgres" ? "ILIKE" : "LIKE"
    const escape = ` ESCAPE '\\'`
    switch (c.operator) {
      case "is_null":
        return `${name} IS NULL`
      case "is_not_null":
        return `${name} IS NOT NULL`
      case "eq":
      case "ne":
      case "lt":
      case "lte":
      case "gt":
      case "gte": {
        const op = {
          eq: "=",
          ne: "<>",
          lt: "<",
          lte: "<=",
          gt: ">",
          gte: ">=",
        }[c.operator]
        return kind === "json"
          ? `${text} ${op} ${bind(c.value)}`
          : `${name} ${op} ${bind(value(c.value))}`
      }
      case "contains":
        return `${text} ${ilike} '%' || ${like(c.value)} || '%'${escape}`
      case "not_contains":
        return `${text} NOT ${ilike} '%' || ${like(c.value)} || '%'${escape}`
      case "starts_with":
        return `${text} ${ilike} ${like(c.value)} || '%'${escape}`
      case "ends_with":
        return `${text} ${ilike} '%' || ${like(c.value)}${escape}`
      case "in":
      case "not_in": {
        const list = c.value
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean)
        if (list.length === 0) return c.operator === "in" ? "1 = 0" : null
        return `${name} ${c.operator === "in" ? "IN" : "NOT IN"} (${list
          .map((v) => bind(value(v)))
          .join(", ")})`
      }
    }
  }
  const group = (g: FilterGroup): string | null => {
    const parts = g.items
      .map((item) => (isGroup(item) ? group(item) : condition(item)))
      .filter((part): part is string => !!part)
    if (parts.length === 0) return null
    if (parts.length === 1) return parts[0]
    return `(${parts.join(g.combinator === "or" ? " OR " : " AND ")})`
  }
  const where = group(query.filter) ?? ""
  const orderBy = query.sort
    .filter((s) => table.columns.some((c) => c.name === s.column))
    .map(
      (s) =>
        `${q(s.column)} ${s.direction === "desc" ? "DESC" : "ASC"} NULLS LAST`
    )
    .join(", ")
  return { where, orderBy, params }
}

/* -------------------------------------------------------------------------------------------------
 * The bar
 * -----------------------------------------------------------------------------------------------*/

/** The texts of the filter bar. */
export interface DbFilterBarLabels {
  filter: string
  sort: string
  addSort: string
  addFilter: string
  addGroup: string
  apply: string
  clear: string
  where: string
  and: string
  or: string
  column: string
  operator: string
  value: string
  remove: string
  /** `{column}`. */
  toggleDirection: string
  /** `{column}`. */
  removeSort: string
  empty: string
  operators: Record<FilterOperator, string>
}

export const DB_FILTER_BAR_LABELS: DbFilterBarLabels = {
  filter: "Filter",
  sort: "Sort",
  addSort: "Add sort",
  addFilter: "Add filter",
  addGroup: "Add group",
  apply: "Apply",
  clear: "Clear",
  where: "where",
  and: "and",
  or: "or",
  column: "Column",
  operator: "Operator",
  value: "Value",
  remove: "Remove",
  toggleDirection: "Change direction of {column}",
  removeSort: "Remove sort by {column}",
  empty: "No filters. Add one to narrow the rows.",
  operators: {
    eq: "=",
    ne: "≠",
    lt: "<",
    lte: "≤",
    gt: ">",
    gte: "≥",
    contains: "contains",
    not_contains: "does not contain",
    starts_with: "starts with",
    ends_with: "ends with",
    in: "in",
    not_in: "not in",
    is_null: "is null",
    is_not_null: "is not null",
  },
}

function newCondition(table: StudioTable): FilterCondition {
  const column = table.columns[0]
  return {
    id: filterId(),
    column: column?.name ?? "",
    operator: column ? operatorsFor(column)[0] : "eq",
    value: "",
  }
}

function updateIn(
  group: FilterGroup,
  id: string,
  change: (
    item: FilterCondition | FilterGroup
  ) => FilterCondition | FilterGroup | null
): FilterGroup {
  if (group.id === id) {
    const next = change(group)
    return next && isGroup(next) ? next : group
  }
  return {
    ...group,
    items: group.items.flatMap((item) => {
      if (item.id === id) {
        const next = change(item)
        return next ? [next] : []
      }
      return isGroup(item) ? [updateIn(item, id, change)] : [item]
    }),
  }
}

function ConditionRow({
  table,
  condition,
  lead,
  labels,
  onChange,
  onRemove,
  onApply,
}: {
  table: StudioTable
  condition: FilterCondition
  lead: React.ReactNode
  labels: DbFilterBarLabels
  onChange: (condition: FilterCondition) => void
  onRemove: () => void
  onApply: () => void
}) {
  const column = table.columns.find((c) => c.name === condition.column)
  const operators = column ? operatorsFor(column) : []
  const kind = column ? columnKind(column) : "text"
  const single = condition.operator !== "in" && condition.operator !== "not_in"
  let input: React.ReactNode = null
  if (!NO_VALUE.includes(condition.operator)) {
    const choices =
      single && kind === "boolean"
        ? ["true", "false"]
        : single && kind === "enum"
          ? (column?.enumValues ?? [])
          : null
    input = choices ? (
      <NativeSelect
        size="sm"
        aria-label={labels.value}
        value={condition.value}
        onChange={(event) =>
          onChange({ ...condition, value: event.target.value })
        }
      >
        <NativeSelectOption value="" disabled>
          {labels.value}
        </NativeSelectOption>
        {choices.map((choice) => (
          <NativeSelectOption key={choice} value={choice}>
            {choice}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    ) : (
      <Input
        aria-label={labels.value}
        value={condition.value}
        placeholder={single ? labels.value : "a, b, c"}
        type={
          single && kind === "date"
            ? "date"
            : single && kind === "datetime"
              ? "datetime-local"
              : "text"
        }
        onChange={(event) =>
          onChange({ ...condition, value: event.target.value })
        }
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            onApply()
          }
        }}
        className="h-7 w-44 font-mono text-xs md:text-xs"
      />
    )
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="w-14 shrink-0 text-right font-mono text-xs text-muted-foreground">
        {lead}
      </span>
      <NativeSelect
        size="sm"
        aria-label={labels.column}
        value={condition.column}
        onChange={(event) => {
          const next = table.columns.find((c) => c.name === event.target.value)
          const ops = next ? operatorsFor(next) : []
          onChange({
            ...condition,
            column: event.target.value,
            operator: ops.includes(condition.operator)
              ? condition.operator
              : (ops[0] ?? "eq"),
          })
        }}
        className="font-mono"
      >
        {table.columns.map((c) => (
          <NativeSelectOption key={c.name} value={c.name}>
            {c.name}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <NativeSelect
        size="sm"
        aria-label={labels.operator}
        value={condition.operator}
        onChange={(event) =>
          onChange({
            ...condition,
            operator: event.target.value as FilterOperator,
          })
        }
      >
        {operators.map((op) => (
          <NativeSelectOption key={op} value={op}>
            {labels.operators[op]}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {input}
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={labels.remove}
        onClick={onRemove}
      >
        <XIcon />
      </Button>
    </div>
  )
}

function GroupEditor({
  table,
  group,
  nested,
  labels,
  onChange,
  onApply,
}: {
  table: StudioTable
  group: FilterGroup
  nested?: boolean
  labels: DbFilterBarLabels
  onChange: (
    id: string,
    change: (
      item: FilterCondition | FilterGroup
    ) => FilterCondition | FilterGroup | null
  ) => void
  onApply: () => void
}) {
  const lead = (index: number) =>
    index === 0 ? (
      labels.where
    ) : index === 1 ? (
      <select
        aria-label={labels.and}
        value={group.combinator}
        onChange={(event) =>
          onChange(group.id, (g) => ({
            ...(g as FilterGroup),
            combinator: event.target.value as "and" | "or",
          }))
        }
        className="rounded border bg-background px-1 py-0.5 font-mono text-xs text-foreground"
      >
        <option value="and">{labels.and}</option>
        <option value="or">{labels.or}</option>
      </select>
    ) : group.combinator === "or" ? (
      labels.or
    ) : (
      labels.and
    )
  return (
    <div
      className={cn(
        "flex flex-col gap-1.5",
        nested && "rounded-md border border-dashed p-2"
      )}
    >
      {group.items.map((item, index) =>
        isGroup(item) ? (
          <div key={item.id} className="flex items-start gap-1.5">
            <span className="w-14 shrink-0 pt-2.5 text-right font-mono text-xs text-muted-foreground">
              {lead(index)}
            </span>
            <div className="min-w-0 flex-1">
              <GroupEditor
                table={table}
                group={item}
                nested
                labels={labels}
                onChange={onChange}
                onApply={onApply}
              />
            </div>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={labels.remove}
              onClick={() => onChange(item.id, () => null)}
              className="mt-2"
            >
              <XIcon />
            </Button>
          </div>
        ) : (
          <ConditionRow
            key={item.id}
            table={table}
            condition={item}
            lead={lead(index)}
            labels={labels}
            onChange={(next) => onChange(item.id, () => next)}
            onRemove={() => onChange(item.id, () => null)}
            onApply={onApply}
          />
        )
      )}
      <div className="flex items-center gap-1 pl-[3.875rem]">
        <Button
          variant="ghost"
          size="xs"
          onClick={() =>
            onChange(group.id, (g) => ({
              ...(g as FilterGroup),
              items: [...(g as FilterGroup).items, newCondition(table)],
            }))
          }
        >
          <PlusIcon data-icon="inline-start" />
          {labels.addFilter}
        </Button>
        {!nested && (
          <Button
            variant="ghost"
            size="xs"
            onClick={() =>
              onChange(group.id, (g) => ({
                ...(g as FilterGroup),
                items: [
                  ...(g as FilterGroup).items,
                  {
                    id: filterId(),
                    combinator: group.combinator === "and" ? "or" : "and",
                    items: [newCondition(table)],
                  },
                ],
              }))
            }
          >
            <ListPlusIcon data-icon="inline-start" />
            {labels.addGroup}
          </Button>
        )}
      </div>
    </div>
  )
}

/**
 * A filter and sort builder in the style of Drizzle Studio: conditions of column, an operator
 * that fits the column's type (=, ≠, <, >, contains, starts with, in, is null …) and a value,
 * joined by AND or OR with one level of nested groups; sort chips that flip direction on click.
 * Filters are drafted and applied together (Apply or Enter); sorting applies at once. The value
 * is a plain `DbQuery`; `queryToSearchParams` / `queryFromSearchParams` keep it in the URL and
 * `queryToSql` turns it into a WHERE and ORDER BY for SQLite or PostgreSQL.
 */
export function DbFilterBar({
  table,
  value,
  onChange,
  defaultOpen = false,
  actions,
  labels: custom,
  className,
}: {
  table: StudioTable
  value: DbQuery
  onChange: (query: DbQuery) => void
  /** Show the filter editor from the start. */
  defaultOpen?: boolean
  /** Extra content on the right of the bar. */
  actions?: React.ReactNode
  labels?: Partial<Omit<DbFilterBarLabels, "operators">> & {
    operators?: Partial<Record<FilterOperator, string>>
  }
  className?: string
}) {
  const labels: DbFilterBarLabels = {
    ...DB_FILTER_BAR_LABELS,
    ...custom,
    operators: { ...DB_FILTER_BAR_LABELS.operators, ...custom?.operators },
  }
  const [open, setOpen] = React.useState(defaultOpen)
  const [draft, setDraft] = React.useState(value.filter)
  const [source, setSource] = React.useState(value.filter)
  // A new filter from outside (another table, the URL) replaces the draft.
  if (source !== value.filter) {
    setSource(value.filter)
    setDraft(value.filter)
  }
  const count = countConditions(value.filter)
  const dirty =
    JSON.stringify(filterToObject(draft)) !==
    JSON.stringify(filterToObject(value.filter))
  const apply = () => onChange({ ...value, filter: draft })
  const unsorted = table.columns.filter(
    (c) => !value.sort.some((s) => s.column === c.name)
  )
  return (
    <div
      data-slot="db-filter-bar"
      className={cn("flex shrink-0 flex-col border-b", className)}
    >
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 px-2 py-1.5">
        <Button
          variant={open ? "secondary" : "ghost"}
          size="sm"
          aria-expanded={open}
          onClick={() => {
            if (!open && draft.items.length === 0)
              setDraft({ ...draft, items: [newCondition(table)] })
            setOpen(!open)
          }}
        >
          <FilterIcon data-icon="inline-start" />
          {labels.filter}
          {count > 0 && (
            <Badge variant="secondary" className="ml-0.5 tabular-nums">
              {count}
            </Badge>
          )}
        </Button>
        <span aria-hidden className="mx-1 h-4 w-px bg-border" />
        <span className="text-xs text-muted-foreground">{labels.sort}</span>
        {value.sort.map((s, index) => (
          <span
            key={s.column}
            className="inline-flex h-6 items-center rounded-md border bg-muted/40 font-mono text-xs"
          >
            <button
              type="button"
              aria-label={labels.toggleDirection.replaceAll(
                "{column}",
                s.column
              )}
              onClick={() =>
                onChange({
                  ...value,
                  sort: value.sort.map((item, i) =>
                    i === index
                      ? {
                          ...item,
                          direction: item.direction === "asc" ? "desc" : "asc",
                        }
                      : item
                  ),
                })
              }
              className="inline-flex h-full items-center gap-1 rounded-l-md px-1.5 hover:bg-muted"
            >
              {s.direction === "asc" ? (
                <ArrowUpIcon className="size-3" />
              ) : (
                <ArrowDownIcon className="size-3" />
              )}
              {s.column}
            </button>
            <button
              type="button"
              aria-label={labels.removeSort.replaceAll("{column}", s.column)}
              onClick={() =>
                onChange({
                  ...value,
                  sort: value.sort.filter((_, i) => i !== index),
                })
              }
              className="inline-flex h-full items-center rounded-r-md border-l px-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <XIcon className="size-3" />
            </button>
          </span>
        ))}
        {unsorted.length > 0 && (
          <NativeSelect
            size="sm"
            aria-label={labels.addSort}
            value=""
            onChange={(event) => {
              if (event.target.value)
                onChange({
                  ...value,
                  sort: [
                    ...value.sort,
                    { column: event.target.value, direction: "asc" },
                  ],
                })
            }}
            className="font-mono"
          >
            <NativeSelectOption value="">+ {labels.addSort}</NativeSelectOption>
            {unsorted.map((c) => (
              <NativeSelectOption key={c.name} value={c.name}>
                {c.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        )}
        {actions && (
          <div className="ml-auto flex items-center gap-1.5">{actions}</div>
        )}
      </div>
      {open && (
        <div className="flex flex-col gap-2 border-t bg-muted/20 px-2 py-2">
          {draft.items.length === 0 ? (
            <p className="px-2 text-sm text-muted-foreground">{labels.empty}</p>
          ) : null}
          <GroupEditor
            table={table}
            group={draft}
            labels={labels}
            onChange={(id, change) => setDraft((d) => updateIn(d, id, change))}
            onApply={apply}
          />
          <div className="flex items-center gap-2 pl-[3.875rem]">
            <Button size="xs" onClick={apply} disabled={!dirty}>
              {labels.apply}
            </Button>
            {(count > 0 || draft.items.length > 0) && (
              <Button
                variant="ghost"
                size="xs"
                onClick={() => {
                  const cleared = emptyFilter()
                  setDraft(cleared)
                  onChange({ ...value, filter: cleared })
                }}
              >
                {labels.clear}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
