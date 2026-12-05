"use client"

import {
  BookmarkIcon,
  FilterIcon,
  PlusIcon,
  SaveIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------------------------------
 * The filter model
 * -----------------------------------------------------------------------------------------------*/

export type AnalyticsFilterOperator = "is" | "is_not" | "contains"

/** One condition on a dimension: `country is DE`, `page contains /docs`. */
export interface AnalyticsFilter {
  dimension: string
  operator: AnalyticsFilterOperator
  value: string
}

/** A named, saved set of filters. */
export interface AnalyticsSegment {
  id: string
  name: string
  filters: AnalyticsFilter[]
}

/** A dimension that can be filtered on. */
export interface AnalyticsDimension {
  key: string
  label: string
}

/** The dimensions of a web-analytics dashboard, with English labels. */
export const ANALYTICS_DIMENSIONS: AnalyticsDimension[] = [
  { key: "page", label: "Page" },
  { key: "entry", label: "Entry page" },
  { key: "exit", label: "Exit page" },
  { key: "referrer", label: "Referrer" },
  { key: "utm_source", label: "UTM source" },
  { key: "utm_medium", label: "UTM medium" },
  { key: "utm_campaign", label: "UTM campaign" },
  { key: "country", label: "Country" },
  { key: "region", label: "Region" },
  { key: "city", label: "City" },
  { key: "browser", label: "Browser" },
  { key: "os", label: "OS" },
  { key: "device", label: "Device" },
  { key: "screen", label: "Screen size" },
  { key: "language", label: "Language" },
  { key: "event", label: "Event" },
]

const OPERATORS: AnalyticsFilterOperator[] = ["is", "is_not", "contains"]

/**
 * Writes filters into URL search params, one `filter=dimension:operator:value` each (the value
 * may contain colons). Other params are kept; earlier filters under `key` are replaced.
 */
export function filtersToParams(
  filters: AnalyticsFilter[],
  params: URLSearchParams = new URLSearchParams(),
  key = "filter"
) {
  const next = new URLSearchParams(params)
  next.delete(key)
  for (const f of filters)
    next.append(key, `${f.dimension}:${f.operator}:${f.value}`)
  return next
}

/** Reads the filters `filtersToParams` wrote; malformed entries are skipped. */
export function paramsToFilters(
  params: URLSearchParams | { getAll(name: string): string[] },
  key = "filter"
): AnalyticsFilter[] {
  const out: AnalyticsFilter[] = []
  for (const raw of params.getAll(key)) {
    const first = raw.indexOf(":")
    const second = raw.indexOf(":", first + 1)
    if (first <= 0 || second < 0) continue
    const operator = raw.slice(first + 1, second) as AnalyticsFilterOperator
    if (!OPERATORS.includes(operator)) continue
    out.push({
      dimension: raw.slice(0, first),
      operator,
      value: raw.slice(second + 1),
    })
  }
  return out
}

/**
 * Whether a record passes all filters. `values` gives the record's values of a dimension (a visit
 * has many pages, so a list); `is` needs one equal value, `is not` none, `contains` one containing
 * the text (case-insensitive). Filters on the same dimension with `is` are OR-ed, everything else
 * AND-ed, like Plausible and Umami.
 */
export function matchesFilters(
  filters: AnalyticsFilter[],
  values: (dimension: string) => readonly string[]
) {
  const byDimension = new Map<string, AnalyticsFilter[]>()
  for (const f of filters)
    byDimension.set(f.dimension, [...(byDimension.get(f.dimension) ?? []), f])
  for (const [dimension, list] of byDimension) {
    const v = values(dimension)
    const is = list.filter((f) => f.operator === "is")
    if (is.length && !is.some((f) => v.includes(f.value))) return false
    for (const f of list) {
      if (f.operator === "is_not" && v.includes(f.value)) return false
      if (
        f.operator === "contains" &&
        !v.some((x) => x.toLowerCase().includes(f.value.toLowerCase()))
      )
        return false
    }
  }
  return true
}

/** Adds a filter unless the same one is already there. */
export function addFilter(filters: AnalyticsFilter[], filter: AnalyticsFilter) {
  return filters.some(
    (f) =>
      f.dimension === filter.dimension &&
      f.operator === filter.operator &&
      f.value === filter.value
  )
    ? filters
    : [...filters, filter]
}

/* -------------------------------------------------------------------------------------------------
 * The bar
 * -----------------------------------------------------------------------------------------------*/

/** The texts of the filter bar. */
export interface AnalyticsFilterBarLabels {
  filters: string
  addFilter: string
  dimension: string
  operator: string
  value: string
  is: string
  is_not: string
  contains: string
  apply: string
  remove: string
  clear: string
  segments: string
  saveSegment: string
  segmentName: string
  save: string
  noSegments: string
  deleteSegment: string
  edit: string
}

export const ANALYTICS_FILTER_BAR_LABELS: AnalyticsFilterBarLabels = {
  filters: "Filters",
  addFilter: "Add filter",
  dimension: "Dimension",
  operator: "Operator",
  value: "Value",
  is: "is",
  is_not: "is not",
  contains: "contains",
  apply: "Apply",
  remove: "Remove filter",
  clear: "Clear all",
  segments: "Segments",
  saveSegment: "Save as segment",
  segmentName: "Segment name",
  save: "Save",
  noSegments: "No saved segments yet.",
  deleteSegment: "Delete segment",
  edit: "Edit filter",
}

/** The add/edit form of a filter. */
function FilterForm({
  initial,
  dimensions,
  suggestions,
  labels,
  onSubmit,
}: {
  initial?: AnalyticsFilter
  dimensions: AnalyticsDimension[]
  suggestions?: (dimension: string) => string[]
  labels: AnalyticsFilterBarLabels
  onSubmit: (filter: AnalyticsFilter) => void
}) {
  const id = React.useId()
  const [dimension, setDimension] = React.useState(
    initial?.dimension ?? dimensions[0]?.key ?? ""
  )
  const [operator, setOperator] = React.useState<AnalyticsFilterOperator>(
    initial?.operator ?? "is"
  )
  const [value, setValue] = React.useState(initial?.value ?? "")
  const options = suggestions?.(dimension) ?? []
  return (
    <form
      className="grid gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (!value.trim()) return
        onSubmit({ dimension, operator, value: value.trim() })
      }}
    >
      <div className="grid grid-cols-2 gap-2">
        <NativeSelect
          size="sm"
          aria-label={labels.dimension}
          className="w-full"
          value={dimension}
          onChange={(e) => {
            setDimension(e.target.value)
            setValue("")
          }}
        >
          {dimensions.map((d) => (
            <NativeSelectOption key={d.key} value={d.key}>
              {d.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <NativeSelect
          size="sm"
          aria-label={labels.operator}
          className="w-full"
          value={operator}
          onChange={(e) =>
            setOperator(e.target.value as AnalyticsFilterOperator)
          }
        >
          {OPERATORS.map((o) => (
            <NativeSelectOption key={o} value={o}>
              {labels[o]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <Input
        aria-label={labels.value}
        placeholder={labels.value}
        value={value}
        list={options.length ? `${id}-values` : undefined}
        onChange={(e) => setValue(e.target.value)}
        className="h-8"
        autoFocus
      />
      {options.length > 0 && (
        <datalist id={`${id}-values`}>
          {options.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>
      )}
      <Button type="submit" size="sm" disabled={!value.trim()}>
        {labels.apply}
      </Button>
    </form>
  )
}

/**
 * The filter bar of a web-analytics dashboard: the active filters as chips ("Country is Germany"),
 * click a chip to edit it, × to remove it; a popover to add one (dimension, is / is not /
 * contains, value with suggestions) and the saved segments (load, save the current filters,
 * delete). Controlled: the filters live with the parent, ideally in the URL through
 * `filtersToParams` / `paramsToFilters`.
 */
export function AnalyticsFilterBar({
  filters,
  onFiltersChange,
  dimensions = ANALYTICS_DIMENSIONS,
  suggestions,
  formatValue,
  segments,
  onSaveSegment,
  onDeleteSegment,
  labels: custom,
  className,
  children,
}: {
  filters: AnalyticsFilter[]
  onFiltersChange: (filters: AnalyticsFilter[]) => void
  dimensions?: AnalyticsDimension[]
  /** Known values of a dimension for the value field. */
  suggestions?: (dimension: string) => string[]
  /** The chip text of a value, e.g. a country name with flag. */
  formatValue?: (dimension: string, value: string) => React.ReactNode
  /** Saved segments; leaves the segment menu out when undefined. */
  segments?: AnalyticsSegment[]
  onSaveSegment?: (name: string, filters: AnalyticsFilter[]) => void
  onDeleteSegment?: (id: string) => void
  labels?: Partial<AnalyticsFilterBarLabels>
  className?: string
  /** Extra controls at the end of the bar. */
  children?: React.ReactNode
}) {
  const labels = { ...ANALYTICS_FILTER_BAR_LABELS, ...custom }
  const [adding, setAdding] = React.useState(false)
  const [editing, setEditing] = React.useState<number | null>(null)
  const [segmentsOpen, setSegmentsOpen] = React.useState(false)
  const [name, setName] = React.useState("")
  const dimensionLabel = (key: string) =>
    dimensions.find((d) => d.key === key)?.label ?? key
  const chipText = (f: AnalyticsFilter) =>
    `${dimensionLabel(f.dimension)} ${labels[f.operator]} ${f.value}`

  return (
    <div
      data-slot="analytics-filter-bar"
      role="toolbar"
      aria-label={labels.filters}
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      <ul className="contents">
        {filters.map((f, i) => (
          <li
            key={`${f.dimension}:${f.operator}:${f.value}`}
            className="inline-flex h-7 max-w-full min-w-0 items-center rounded-md border bg-background text-xs shadow-xs pointer-coarse:h-9"
          >
            <Popover
              open={editing === i}
              onOpenChange={(o) => setEditing(o ? i : null)}
            >
              <PopoverTrigger
                render={
                  <button
                    type="button"
                    aria-label={`${labels.edit}: ${chipText(f)}`}
                    className="flex h-full min-w-0 items-center gap-1 rounded-l-md pr-1 pl-2 outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  />
                }
              >
                <span className="shrink-0 text-muted-foreground">
                  {dimensionLabel(f.dimension)}
                </span>
                <span
                  className={cn(
                    "font-medium",
                    f.operator === "is_not" && "text-destructive"
                  )}
                >
                  {labels[f.operator]}
                </span>
                <span className="max-w-48 min-w-0 truncate font-medium">
                  {formatValue?.(f.dimension, f.value) ?? f.value}
                </span>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-80">
                <FilterForm
                  initial={f}
                  dimensions={dimensions}
                  suggestions={suggestions}
                  labels={labels}
                  onSubmit={(next) => {
                    onFiltersChange(filters.map((x, j) => (j === i ? next : x)))
                    setEditing(null)
                  }}
                />
              </PopoverContent>
            </Popover>
            <button
              type="button"
              aria-label={`${labels.remove}: ${chipText(f)}`}
              onClick={() => onFiltersChange(filters.filter((_, j) => j !== i))}
              className="flex h-full items-center rounded-r-md px-1.5 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:px-3"
            >
              <XIcon className="size-3" />
            </button>
          </li>
        ))}
      </ul>
      <Popover open={adding} onOpenChange={setAdding}>
        <PopoverTrigger
          render={
            <Button variant="outline" size="sm">
              {filters.length ? <PlusIcon /> : <FilterIcon />}
              {labels.addFilter}
            </Button>
          }
        />
        <PopoverContent align="start" className="w-80">
          {adding && (
            <FilterForm
              dimensions={dimensions}
              suggestions={suggestions}
              labels={labels}
              onSubmit={(f) => {
                onFiltersChange(addFilter(filters, f))
                setAdding(false)
              }}
            />
          )}
        </PopoverContent>
      </Popover>
      {filters.length > 0 && (
        <Button variant="ghost" size="sm" onClick={() => onFiltersChange([])}>
          {labels.clear}
        </Button>
      )}
      {segments && (
        <Popover open={segmentsOpen} onOpenChange={setSegmentsOpen}>
          <PopoverTrigger
            render={
              <Button variant="ghost" size="sm">
                <BookmarkIcon />
                {labels.segments}
              </Button>
            }
          />
          <PopoverContent align="start" className="w-80">
            {segments.length === 0 ? (
              <p className="px-1 text-sm text-muted-foreground">
                {labels.noSegments}
              </p>
            ) : (
              <ul className="grid gap-0.5">
                {segments.map((s) => (
                  <li key={s.id} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onFiltersChange(s.filters)
                        setSegmentsOpen(false)
                      }}
                      className="flex min-w-0 flex-1 flex-col rounded-md px-2 py-1 text-left outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      <span className="truncate text-sm font-medium">
                        {s.name}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {s.filters.map(chipText).join(", ")}
                      </span>
                    </button>
                    {onDeleteSegment && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`${labels.deleteSegment}: ${s.name}`}
                        onClick={() => onDeleteSegment(s.id)}
                      >
                        <Trash2Icon />
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {onSaveSegment && filters.length > 0 && (
              <form
                className="flex gap-2 border-t pt-2.5"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!name.trim()) return
                  onSaveSegment(name.trim(), filters)
                  setName("")
                }}
              >
                <Input
                  aria-label={labels.segmentName}
                  placeholder={labels.saveSegment}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-7"
                />
                <Button
                  type="submit"
                  size="sm"
                  variant="outline"
                  disabled={!name.trim()}
                >
                  <SaveIcon />
                  {labels.save}
                </Button>
              </form>
            )}
          </PopoverContent>
        </Popover>
      )}
      {children && (
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {children}
        </div>
      )}
    </div>
  )
}
