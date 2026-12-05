"use client"

import { PlusIcon, Trash2Icon, XIcon } from "lucide-react"
import * as React from "react"

import {
  byId,
  type CrmUser,
  daysBetween,
  mergeLabels,
} from "@/components/opngw/crm"
import type {
  PropertyDef,
  PropertyType,
  RelationOption,
} from "@/components/opngw/crm-properties-panel"
import { MultiSelect } from "@/components/opngw/multi-select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

/** Comparison operators of a filter condition. */
export type FilterOperator =
  | "contains"
  | "not-contains"
  | "is"
  | "is-not"
  | "starts-with"
  | "gt"
  | "lt"
  | "before"
  | "after"
  | "in-last-days"
  | "in-next-days"
  | "is-any-of"
  | "is-none-of"
  | "is-true"
  | "is-false"
  | "is-empty"
  | "is-not-empty"

/** One condition: a property, an operator and (for most operators) a value. */
export interface FilterCondition {
  id: string
  key: string
  operator: FilterOperator
  value?: unknown
}

/** Conditions joined by AND or OR. */
export interface FilterGroup {
  id: string
  conjunction: "and" | "or"
  conditions: FilterCondition[]
}

/** A filter: groups joined by AND or OR. An empty filter matches everything. */
export interface CrmFilter {
  conjunction: "and" | "or"
  groups: FilterGroup[]
}

export const EMPTY_FILTER: CrmFilter = { conjunction: "and", groups: [] }

const TEXT: FilterOperator[] = [
  "contains",
  "not-contains",
  "is",
  "is-not",
  "starts-with",
  "is-empty",
  "is-not-empty",
]
const NUMBER: FilterOperator[] = ["is", "gt", "lt", "is-empty", "is-not-empty"]
const DATE: FilterOperator[] = [
  "before",
  "after",
  "in-last-days",
  "in-next-days",
  "is-empty",
  "is-not-empty",
]
const CHOICE: FilterOperator[] = [
  "is-any-of",
  "is-none-of",
  "is-empty",
  "is-not-empty",
]

/** The operators that make sense for a property type. */
export function operatorsFor(type: PropertyType): FilterOperator[] {
  switch (type) {
    case "number":
    case "currency":
    case "rating":
      return NUMBER
    case "date":
      return DATE
    case "select":
    case "multi-select":
    case "user":
    case "relation":
      return CHOICE
    case "checkbox":
      return ["is-true", "is-false"]
    default:
      return TEXT
  }
}

const NO_VALUE: FilterOperator[] = [
  "is-true",
  "is-false",
  "is-empty",
  "is-not-empty",
]

function empty(v: unknown) {
  return (
    v === undefined ||
    v === null ||
    v === "" ||
    (Array.isArray(v) && v.length === 0)
  )
}

/** Whether one condition holds for a record's values. */
export function matchesCondition(
  values: Record<string, unknown>,
  c: FilterCondition,
  now: string
): boolean {
  const v = values[c.key]
  switch (c.operator) {
    case "is-empty":
      return empty(v)
    case "is-not-empty":
      return !empty(v)
    case "is-true":
      return !!v
    case "is-false":
      return !v
  }
  if (empty(c.value)) return true // an unfinished condition does not filter
  const text = String(v ?? "").toLowerCase()
  const want = String(c.value).toLowerCase()
  switch (c.operator) {
    case "contains":
      return text.includes(want)
    case "not-contains":
      return !text.includes(want)
    case "starts-with":
      return text.startsWith(want)
    case "is":
      return typeof v === "number" ? v === Number(c.value) : text === want
    case "is-not":
      return text !== want
    case "gt":
      return Number(v) > Number(c.value)
    case "lt":
      return Number(v) < Number(c.value)
    case "before":
      return !empty(v) && String(v).slice(0, 10) < String(c.value)
    case "after":
      return !empty(v) && String(v).slice(0, 10) > String(c.value)
    case "in-last-days": {
      if (empty(v)) return false
      const d = daysBetween(String(v).slice(0, 10), now.slice(0, 10))
      return d >= 0 && d <= Number(c.value)
    }
    case "in-next-days": {
      if (empty(v)) return false
      const d = daysBetween(now.slice(0, 10), String(v).slice(0, 10))
      return d >= 0 && d <= Number(c.value)
    }
    case "is-any-of": {
      const set = c.value as string[]
      return Array.isArray(v)
        ? v.some((x) => set.includes(String(x)))
        : set.includes(String(v))
    }
    case "is-none-of": {
      const set = c.value as string[]
      return Array.isArray(v)
        ? !v.some((x) => set.includes(String(x)))
        : !set.includes(String(v))
    }
  }
  return true
}

/** Whether a record's values match a filter. */
export function matchesFilter(
  values: Record<string, unknown>,
  filter: CrmFilter,
  now: string
): boolean {
  const groups = filter.groups.filter((g) => g.conditions.length)
  if (!groups.length) return true
  const test = (g: FilterGroup) =>
    g.conjunction === "and"
      ? g.conditions.every((c) => matchesCondition(values, c, now))
      : g.conditions.some((c) => matchesCondition(values, c, now))
  return filter.conjunction === "and" ? groups.every(test) : groups.some(test)
}

/** The number of conditions in a filter. */
export function filterSize(filter: CrmFilter) {
  return filter.groups.reduce((n, g) => n + g.conditions.length, 0)
}

/** The texts of the filter builder. */
export interface CrmFilterBuilderLabels {
  operators: Record<FilterOperator, string>
  where: string
  and: string
  or: string
  property: string
  operator: string
  value: string
  days: string
  addCondition: string
  addGroup: string
  removeCondition: string
  removeGroup: string
  clear: string
  empty: string
  /** Between groups. */
  groupJoin: string
  choose: string
}

export const CRM_FILTER_BUILDER_LABELS: CrmFilterBuilderLabels = {
  operators: {
    contains: "contains",
    "not-contains": "does not contain",
    is: "is",
    "is-not": "is not",
    "starts-with": "starts with",
    gt: "is greater than",
    lt: "is less than",
    before: "is before",
    after: "is after",
    "in-last-days": "is in the last",
    "in-next-days": "is in the next",
    "is-any-of": "is any of",
    "is-none-of": "is none of",
    "is-true": "is checked",
    "is-false": "is not checked",
    "is-empty": "is empty",
    "is-not-empty": "is not empty",
  },
  where: "Where",
  and: "and",
  or: "or",
  property: "Property",
  operator: "Operator",
  value: "Value",
  days: "days",
  addCondition: "Add condition",
  addGroup: "Add condition group",
  removeCondition: "Remove condition",
  removeGroup: "Remove group",
  clear: "Clear all",
  empty: "No filters. Records are not filtered.",
  groupJoin: "Groups joined with",
  choose: "Choose…",
}

let seq = 0
const uid = (prefix: string) =>
  `${prefix}-${(++seq).toString(36)}-${Math.random().toString(36).slice(2, 6)}`

/**
 * A filter builder (Attio / Notion / HubSpot filters): conditions of property, operator and value
 * joined by AND or OR inside a group, and groups joined by AND or OR. Operators and value editors
 * follow the property type: text, numbers, dates (before, after, in the last / next N days),
 * choices (any of / none of), checkboxes, empty / not empty. `matchesFilter` evaluates it.
 *
 * Variants: `groups` true (several groups) or false (one flat list); `density`; `bare` without
 * the card frame (inside a popover).
 */
export function CrmFilterBuilder({
  properties,
  value,
  onChange,
  users = [],
  relations = [],
  groups: allowGroups = true,
  bare = false,
  labels: custom,
  className,
}: {
  /** The filterable properties. */
  properties: PropertyDef[]
  value: CrmFilter
  onChange: (filter: CrmFilter) => void
  users?: CrmUser[]
  relations?: RelationOption[]
  groups?: boolean
  bare?: boolean
  labels?: Partial<CrmFilterBuilderLabels>
  className?: string
}) {
  const labels = mergeLabels(CRM_FILTER_BUILDER_LABELS, custom)

  function setGroup(id: string, patch: Partial<FilterGroup>) {
    onChange({
      ...value,
      groups: value.groups.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    })
  }
  function addCondition(groupId?: string) {
    const def = properties[0]
    if (!def) return
    const condition: FilterCondition = {
      id: uid("c"),
      key: def.key,
      operator: operatorsFor(def.type)[0]!,
    }
    const group = value.groups.find((g) => g.id === groupId) ?? value.groups[0]
    if (!group) {
      onChange({
        ...value,
        groups: [{ id: uid("g"), conjunction: "and", conditions: [condition] }],
      })
      return
    }
    setGroup(group.id, { conditions: [...group.conditions, condition] })
  }
  function addGroup() {
    const def = properties[0]
    if (!def) return
    onChange({
      ...value,
      groups: [
        ...value.groups,
        {
          id: uid("g"),
          conjunction: "and",
          conditions: [
            {
              id: uid("c"),
              key: def.key,
              operator: operatorsFor(def.type)[0]!,
            },
          ],
        },
      ],
    })
  }

  return (
    <div
      data-slot="crm-filter-builder"
      className={cn(
        "flex flex-col gap-2",
        !bare && "rounded-xl border bg-card p-3",
        className
      )}
    >
      {value.groups.length === 0 && (
        <p className="text-sm text-muted-foreground">{labels.empty}</p>
      )}
      {value.groups.map((group, gi) => (
        <React.Fragment key={group.id}>
          {gi > 0 && (
            <div className="flex items-center gap-2">
              <NativeSelect
                size="sm"
                aria-label={labels.groupJoin}
                value={value.conjunction}
                onChange={(e) =>
                  onChange({
                    ...value,
                    conjunction: e.target.value as "and" | "or",
                  })
                }
                className="w-20"
              >
                <NativeSelectOption value="and">
                  {labels.and}
                </NativeSelectOption>
                <NativeSelectOption value="or">{labels.or}</NativeSelectOption>
              </NativeSelect>
              <span className="h-px flex-1 bg-border" />
            </div>
          )}
          <div
            role="group"
            className={cn(
              "flex flex-col gap-1.5",
              allowGroups &&
                value.groups.length > 1 &&
                "rounded-lg border border-dashed p-2"
            )}
          >
            {group.conditions.map((c, ci) => (
              <ConditionRow
                key={c.id}
                condition={c}
                prefix={
                  ci === 0 ? (
                    <span className="w-20 px-1 text-sm text-muted-foreground">
                      {labels.where}
                    </span>
                  ) : ci === 1 ? (
                    <NativeSelect
                      size="sm"
                      aria-label={labels.operator}
                      value={group.conjunction}
                      onChange={(e) =>
                        setGroup(group.id, {
                          conjunction: e.target.value as "and" | "or",
                        })
                      }
                      className="w-20"
                    >
                      <NativeSelectOption value="and">
                        {labels.and}
                      </NativeSelectOption>
                      <NativeSelectOption value="or">
                        {labels.or}
                      </NativeSelectOption>
                    </NativeSelect>
                  ) : (
                    <span className="w-20 px-1 text-sm text-muted-foreground">
                      {group.conjunction === "and" ? labels.and : labels.or}
                    </span>
                  )
                }
                properties={properties}
                users={users}
                relations={relations}
                labels={labels}
                onChange={(next) =>
                  setGroup(group.id, {
                    conditions: group.conditions.map((x) =>
                      x.id === c.id ? next : x
                    ),
                  })
                }
                onRemove={() => {
                  const rest = group.conditions.filter((x) => x.id !== c.id)
                  if (rest.length) setGroup(group.id, { conditions: rest })
                  else
                    onChange({
                      ...value,
                      groups: value.groups.filter((g) => g.id !== group.id),
                    })
                }}
              />
            ))}
            {allowGroups && value.groups.length > 1 && (
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => addCondition(group.id)}
                >
                  <PlusIcon />
                  {labels.addCondition}
                </Button>
                <Button
                  variant="ghost"
                  size="xs"
                  className="ml-auto text-muted-foreground"
                  onClick={() =>
                    onChange({
                      ...value,
                      groups: value.groups.filter((g) => g.id !== group.id),
                    })
                  }
                >
                  <Trash2Icon />
                  {labels.removeGroup}
                </Button>
              </div>
            )}
          </div>
        </React.Fragment>
      ))}
      <div className="flex flex-wrap gap-1">
        {!(allowGroups && value.groups.length > 1) && (
          <Button variant="ghost" size="sm" onClick={() => addCondition()}>
            <PlusIcon />
            {labels.addCondition}
          </Button>
        )}
        {allowGroups && (
          <Button variant="ghost" size="sm" onClick={addGroup}>
            <PlusIcon />
            {labels.addGroup}
          </Button>
        )}
        {value.groups.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto text-muted-foreground"
            onClick={() => onChange({ ...value, groups: [] })}
          >
            {labels.clear}
          </Button>
        )}
      </div>
    </div>
  )
}

function ConditionRow({
  condition: c,
  prefix,
  properties,
  users,
  relations,
  labels,
  onChange,
  onRemove,
}: {
  condition: FilterCondition
  prefix: React.ReactNode
  properties: PropertyDef[]
  users: CrmUser[]
  relations: RelationOption[]
  labels: CrmFilterBuilderLabels
  onChange: (c: FilterCondition) => void
  onRemove: () => void
}) {
  const def = properties.find((p) => p.key === c.key) ?? properties[0]!
  const ops = operatorsFor(def.type)
  let editor: React.ReactNode = null
  if (!NO_VALUE.includes(c.operator)) {
    if (c.operator === "is-any-of" || c.operator === "is-none-of") {
      const options =
        def.type === "user"
          ? users.map((u) => ({ value: u.id, label: u.name }))
          : def.type === "relation"
            ? relations.map((r) => ({ value: r.id, label: r.label }))
            : (def.options ?? []).map((o) => ({
                value: o.value,
                label: o.label,
              }))
      editor = (
        <MultiSelect
          aria-label={labels.value}
          size="sm"
          options={options}
          value={(c.value as string[] | undefined) ?? []}
          onValueChange={(v) => onChange({ ...c, value: v })}
          labels={{ placeholder: labels.choose }}
          maxVisible={2}
          className="min-w-40 flex-1"
        />
      )
    } else if (c.operator === "in-last-days" || c.operator === "in-next-days") {
      editor = (
        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Input
            aria-label={labels.value}
            type="number"
            min={0}
            value={String(c.value ?? "")}
            onChange={(e) =>
              onChange({
                ...c,
                value: e.target.value === "" ? "" : Number(e.target.value),
              })
            }
            className="h-7 w-20"
          />
          {labels.days}
        </span>
      )
    } else {
      const numeric =
        def.type === "number" ||
        def.type === "currency" ||
        def.type === "rating"
      editor = (
        <Input
          aria-label={labels.value}
          type={def.type === "date" ? "date" : numeric ? "number" : "text"}
          value={String(c.value ?? "")}
          onChange={(e) =>
            onChange({
              ...c,
              value:
                numeric && e.target.value !== ""
                  ? Number(e.target.value)
                  : e.target.value,
            })
          }
          className="h-7 min-w-32 flex-1"
        />
      )
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5" data-condition={c.id}>
      {prefix}
      <NativeSelect
        size="sm"
        aria-label={labels.property}
        value={def.key}
        onChange={(e) => {
          const next = properties.find((p) => p.key === e.target.value)!
          onChange({
            ...c,
            key: next.key,
            operator: operatorsFor(next.type)[0]!,
            value: undefined,
          })
        }}
        className="min-w-36"
      >
        {properties.map((p) => (
          <NativeSelectOption key={p.key} value={p.key}>
            {p.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <NativeSelect
        size="sm"
        aria-label={labels.operator}
        value={c.operator}
        onChange={(e) => {
          const op = e.target.value as FilterOperator
          const multi = op === "is-any-of" || op === "is-none-of"
          const wasMulti =
            c.operator === "is-any-of" || c.operator === "is-none-of"
          onChange({
            ...c,
            operator: op,
            value: multi === wasMulti ? c.value : undefined,
          })
        }}
      >
        {ops.map((o) => (
          <NativeSelectOption key={o} value={o}>
            {labels.operators[o]}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {editor}
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={labels.removeCondition}
        onClick={onRemove}
      >
        <XIcon />
      </Button>
    </div>
  )
}

/** A short text of a condition ("Owner is any of Avery Holt"), for chips and summaries. */
export function describeCondition(
  c: FilterCondition,
  properties: PropertyDef[],
  {
    users = [],
    labels = CRM_FILTER_BUILDER_LABELS,
  }: { users?: CrmUser[]; labels?: CrmFilterBuilderLabels } = {}
) {
  const def = properties.find((p) => p.key === c.key)
  const name = def?.label ?? c.key
  const op = labels.operators[c.operator]
  if (NO_VALUE.includes(c.operator)) return `${name} ${op}`
  const value = Array.isArray(c.value)
    ? c.value
        .map((v) =>
          def?.type === "user"
            ? (byId(users, String(v))?.name ?? v)
            : (def?.options?.find((o) => o.value === v)?.label ?? v)
        )
        .join(", ")
    : String(c.value ?? "")
  return `${name} ${op} ${value}${c.operator.startsWith("in-") ? ` ${labels.days}` : ""}`
}
