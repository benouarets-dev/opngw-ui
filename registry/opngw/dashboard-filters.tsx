"use client"

import { FilterIcon, XIcon } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

/** The active filters: selected values per dimension key. */
export type CrossFilters = Record<string, string[]>

/** What the dashboard compares the current period with. */
export type ComparisonPeriod = "none" | "previous" | "year"

/** A dimension that can be filtered, with its values. */
export interface FilterDimension {
  key: string
  label: string
  options: { value: string; label: string }[]
}

/** The state and actions of the cross-filter context. */
export interface CrossFilterState {
  filters: CrossFilters
  /** Adds the value to the dimension's filter, or removes it when it is there. */
  toggle: (dimension: string, value: string) => void
  /** Replaces the values of a dimension (empty removes the filter). */
  set: (dimension: string, values: string[]) => void
  /** Clears one dimension, or all filters without an argument. */
  clear: (dimension?: string) => void
  /** Whether the value is selected in the dimension's filter. */
  isSelected: (dimension: string, value: string) => boolean
  /**
   * Whether a mark of the value should be dimmed: its dimension is filtered and the value is not
   * selected. Widgets keep showing their own dimension's unselected marks, dimmed.
   */
  isDimmed: (dimension: string, value: string) => boolean
  /** How many values are selected over all dimensions. */
  count: number
  comparison: ComparisonPeriod
  setComparison: (comparison: ComparisonPeriod) => void
}

const CrossFilterContext = React.createContext<CrossFilterState | null>(null)

/**
 * Holds the global filters of a dashboard. Every widget inside reads them with `useCrossFilter()`
 * and calls `toggle(dimension, value)` when a bar, segment or row is clicked, so one click
 * filters all widgets (cross-filtering). Controlled with `value`/`onChange` (keep the filters in
 * the URL) or uncontrolled with `defaultValue`; the comparison period likewise.
 */
export function CrossFilterProvider({
  value,
  defaultValue = {},
  onChange,
  comparison: comparisonProp,
  defaultComparison = "none",
  onComparisonChange,
  children,
}: {
  value?: CrossFilters
  defaultValue?: CrossFilters
  onChange?: (filters: CrossFilters) => void
  comparison?: ComparisonPeriod
  defaultComparison?: ComparisonPeriod
  onComparisonChange?: (comparison: ComparisonPeriod) => void
  children: React.ReactNode
}) {
  const [own, setOwn] = React.useState<CrossFilters>(defaultValue)
  const [ownComparison, setOwnComparison] =
    React.useState<ComparisonPeriod>(defaultComparison)
  const filters = value ?? own
  const comparison = comparisonProp ?? ownComparison

  const state = React.useMemo<CrossFilterState>(() => {
    const commit = (next: CrossFilters) => {
      const clean = Object.fromEntries(
        Object.entries(next).filter(([, v]) => v.length > 0)
      )
      setOwn(clean)
      onChange?.(clean)
    }
    return {
      filters,
      toggle: (dimension, v) => {
        const current = filters[dimension] ?? []
        commit({
          ...filters,
          [dimension]: current.includes(v)
            ? current.filter((x) => x !== v)
            : [...current, v],
        })
      },
      set: (dimension, values) => commit({ ...filters, [dimension]: values }),
      clear: (dimension) =>
        commit(dimension ? { ...filters, [dimension]: [] } : {}),
      isSelected: (dimension, v) => !!filters[dimension]?.includes(v),
      isDimmed: (dimension, v) =>
        !!filters[dimension]?.length && !filters[dimension].includes(v),
      count: Object.values(filters).reduce((s, v) => s + v.length, 0),
      comparison,
      setComparison: (next) => {
        setOwnComparison(next)
        onComparisonChange?.(next)
      },
    }
  }, [filters, comparison, onChange, onComparisonChange])

  return (
    <CrossFilterContext.Provider value={state}>
      {children}
    </CrossFilterContext.Provider>
  )
}

/** The dashboard's filters; outside a `CrossFilterProvider` a no-op state without filters. */
export function useCrossFilter(): CrossFilterState {
  const context = React.useContext(CrossFilterContext)
  return context ?? NO_FILTERS
}

const NO_FILTERS: CrossFilterState = {
  filters: {},
  toggle: () => {},
  set: () => {},
  clear: () => {},
  isSelected: () => false,
  isDimmed: () => false,
  count: 0,
  comparison: "none",
  setComparison: () => {},
}

/**
 * The rows that pass the filters. `except` skips a dimension: a widget that shows a dimension
 * itself passes its key, so its own selection dims marks instead of removing them.
 */
export function applyCrossFilters<Row extends Record<string, unknown>>(
  rows: Row[],
  filters: CrossFilters,
  except?: string | string[]
) {
  const skip = new Set(Array.isArray(except) ? except : except ? [except] : [])
  const active = Object.entries(filters).filter(
    ([key, values]) => values.length > 0 && !skip.has(key)
  )
  if (active.length === 0) return rows
  return rows.filter((row) =>
    active.every(([key, values]) => values.includes(String(row[key])))
  )
}

/** The texts of the filter bar. */
export interface DashboardFiltersLabels {
  label: string
  addFilter: string
  /** Chip of a filter: `{dimension}`, `{values}`. */
  chip: string
  /** "+2 more" in a chip: `{count}`. */
  more: string
  remove: string
  clearAll: string
  compare: string
  comparison: Record<ComparisonPeriod, string>
  /** Announced when the filters change: `{count}`. */
  active: string
  none: string
  /** The button that opens the filters in a sheet on narrow widths. */
  filters: string
  /** Closes the filter sheet. */
  done: string
}

export const DASHBOARD_FILTERS_LABELS: DashboardFiltersLabels = {
  label: "Dashboard filters",
  addFilter: "Filter",
  chip: "{dimension}: {values}",
  more: "+{count}",
  remove: "Remove filter",
  clearAll: "Clear all",
  compare: "Compare",
  comparison: {
    none: "No comparison",
    previous: "Previous period",
    year: "Same period last year",
  },
  active: "{count} filters active",
  none: "No filters",
  filters: "Filters",
  done: "Done",
}

/**
 * The global filter bar of a dashboard, in one row above the widgets: a filter menu per
 * dimension (multi-select), the active filters as removable chips (a click on a chart adds one
 * too, through the same `CrossFilterProvider`), "Clear all", and a comparison-period toggle.
 * `start` holds controls before the filters (a time range picker), `end` after them.
 *
 * The bar is a container: below 42rem of its own width the filter menus and the comparison toggle
 * move into a bottom sheet behind one "Filters (n)" button; the chips stay in the bar.
 */
export function DashboardFilterBar({
  dimensions,
  comparison = true,
  comparisons = ["none", "previous", "year"],
  start,
  end,
  labels: custom,
  className,
}: {
  dimensions: FilterDimension[]
  /** Show the comparison-period toggle. */
  comparison?: boolean
  comparisons?: ComparisonPeriod[]
  start?: React.ReactNode
  end?: React.ReactNode
  labels?: Partial<DashboardFiltersLabels>
  className?: string
}) {
  const labels = {
    ...DASHBOARD_FILTERS_LABELS,
    ...custom,
    comparison: {
      ...DASHBOARD_FILTERS_LABELS.comparison,
      ...custom?.comparison,
    },
  }
  const state = useCrossFilter()
  const fill = (text: string, values: Record<string, string | number>) =>
    text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""))
  const optionLabel = (d: FilterDimension, value: string) =>
    d.options.find((o) => o.value === value)?.label ?? value
  const chips = Object.entries(state.filters).filter(([, v]) => v.length)
  return (
    <div
      role="toolbar"
      aria-label={labels.label}
      data-slot="dashboard-filter-bar"
      className={cn(
        "@container/filters flex w-full min-w-0 flex-wrap items-center gap-2",
        className
      )}
    >
      {start}
      <FilterSheet
        dimensions={dimensions}
        comparison={comparison}
        comparisons={comparisons}
        labels={labels}
        className="@2xl/filters:hidden"
      />
      <span className="hidden @2xl/filters:contents">
        {dimensions.map((d) => {
          const selected = state.filters[d.key] ?? []
          return (
            <DropdownMenu key={d.key}>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="sm"
                    className={cn(
                      "border-dashed",
                      selected.length && "border-solid"
                    )}
                  />
                }
              >
                <FilterIcon data-icon="inline-start" />
                {d.label}
                {selected.length > 0 && (
                  <span className="rounded-sm bg-muted px-1 font-mono text-xs tabular-nums">
                    {selected.length}
                  </span>
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="min-w-48">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>{d.label}</DropdownMenuLabel>
                  {d.options.map((o) => (
                    <DropdownMenuCheckboxItem
                      key={o.value}
                      checked={selected.includes(o.value)}
                      onCheckedChange={() => state.toggle(d.key, o.value)}
                      closeOnClick={false}
                    >
                      {o.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuGroup>
                {selected.length > 0 && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuCheckboxItem
                        checked={false}
                        onCheckedChange={() => state.clear(d.key)}
                      >
                        {labels.clearAll}
                      </DropdownMenuCheckboxItem>
                    </DropdownMenuGroup>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )
        })}
      </span>
      {chips.map(([key, values]) => {
        const d = dimensions.find((x) => x.key === key)
        const names = values.map((v) => (d ? optionLabel(d, v) : v))
        const text = fill(labels.chip, {
          dimension: d?.label ?? key,
          values:
            names.slice(0, 2).join(", ") +
            (names.length > 2
              ? ` ${fill(labels.more, { count: names.length - 2 })}`
              : ""),
        })
        return (
          <span
            key={key}
            className="inline-flex h-7 items-center gap-1 rounded-md bg-muted pr-0.5 pl-2 text-xs"
          >
            {text}
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={`${labels.remove}: ${text}`}
              onClick={() => state.clear(key)}
            >
              <XIcon />
            </Button>
          </span>
        )
      })}
      {chips.length > 0 && (
        <Button variant="ghost" size="sm" onClick={() => state.clear()}>
          {labels.clearAll}
        </Button>
      )}
      <span className="sr-only" aria-live="polite">
        {state.count
          ? fill(labels.active, { count: state.count })
          : labels.none}
      </span>
      <div className="ml-auto flex max-w-full min-w-0 flex-wrap items-center gap-2">
        {comparison && (
          <ComparisonToggle
            className="hidden @2xl/filters:inline-flex"
            options={comparisons}
            labels={labels}
            value={state.comparison}
            onChange={state.setComparison}
          />
        )}
        {end}
      </div>
    </div>
  )
}

/** The filters of the bar in a bottom sheet, for narrow widths: checkboxes per dimension. */
function FilterSheet({
  dimensions,
  comparison,
  comparisons,
  labels,
  className,
}: {
  dimensions: FilterDimension[]
  comparison: boolean
  comparisons: ComparisonPeriod[]
  labels: DashboardFiltersLabels
  className?: string
}) {
  const state = useCrossFilter()
  const id = React.useId()
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className={cn(state.count === 0 && "border-dashed", className)}
          />
        }
      >
        <FilterIcon data-icon="inline-start" />
        {labels.filters}
        {state.count > 0 && (
          <span className="rounded-sm bg-muted px-1 font-mono text-xs tabular-nums">
            {state.count}
          </span>
        )}
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85dvh]">
        <SheetHeader>
          <SheetTitle>{labels.filters}</SheetTitle>
        </SheetHeader>
        <div className="flex min-h-0 flex-col gap-5 overflow-y-auto px-4">
          {dimensions.map((d) => (
            <fieldset key={d.key} className="flex flex-col gap-1">
              <legend className="mb-1 text-xs font-medium text-muted-foreground">
                {d.label}
              </legend>
              {d.options.map((o) => {
                const optionId = `${id}-${d.key}-${o.value}`
                return (
                  <div
                    key={o.value}
                    className="flex min-h-9 items-center gap-3"
                  >
                    <Checkbox
                      id={optionId}
                      checked={state.isSelected(d.key, o.value)}
                      onCheckedChange={() => state.toggle(d.key, o.value)}
                    />
                    <Label htmlFor={optionId} className="flex-1 font-normal">
                      {o.label}
                    </Label>
                  </div>
                )
              })}
            </fieldset>
          ))}
          {comparison && (
            <fieldset className="flex flex-col gap-1">
              <legend className="mb-1 text-xs font-medium text-muted-foreground">
                {labels.compare}
              </legend>
              <RadioGroup
                value={state.comparison}
                onValueChange={(v) =>
                  state.setComparison(v as ComparisonPeriod)
                }
                aria-label={labels.compare}
                className="gap-0"
              >
                {comparisons.map((o) => (
                  <div key={o} className="flex min-h-9 items-center gap-3">
                    <RadioGroupItem value={o} id={`${id}-compare-${o}`} />
                    <Label
                      htmlFor={`${id}-compare-${o}`}
                      className="flex-1 font-normal"
                    >
                      {labels.comparison[o]}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </fieldset>
          )}
        </div>
        <SheetFooter className="flex-row justify-between">
          <Button
            variant="ghost"
            disabled={state.count === 0}
            onClick={() => state.clear()}
          >
            {labels.clearAll}
          </Button>
          <SheetClose render={<Button />}>{labels.done}</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

/**
 * The comparison-period toggle on its own (a segmented control). Inside a `CrossFilterProvider`
 * without `value` it reads and writes the provider's comparison.
 */
export function ComparisonToggle({
  value: valueProp,
  onChange,
  options = ["none", "previous", "year"],
  labels: custom,
  className,
}: {
  value?: ComparisonPeriod
  onChange?: (value: ComparisonPeriod) => void
  options?: ComparisonPeriod[]
  labels?: Partial<DashboardFiltersLabels>
  className?: string
}) {
  const labels = {
    ...DASHBOARD_FILTERS_LABELS,
    ...custom,
    comparison: {
      ...DASHBOARD_FILTERS_LABELS.comparison,
      ...custom?.comparison,
    },
  }
  const state = useCrossFilter()
  const value = valueProp ?? state.comparison
  const set = onChange ?? state.setComparison
  return (
    <div
      role="radiogroup"
      aria-label={labels.compare}
      className={cn(
        "inline-flex h-7 max-w-full items-center overflow-x-auto rounded-md border p-0.5 text-xs",
        className
      )}
    >
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === o}
          onClick={() => set(o)}
          className={cn(
            "h-full rounded-sm px-2 whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
            value === o && "bg-muted font-medium text-foreground"
          )}
        >
          {labels.comparison[o]}
        </button>
      ))}
    </div>
  )
}
