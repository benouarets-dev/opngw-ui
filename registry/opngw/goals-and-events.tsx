"use client"

import { FileTextIcon, FilterIcon, MousePointerClickIcon } from "lucide-react"
import * as React from "react"

import { changeOf, fillLabel } from "@/components/opngw/analytics-format"
import { TrendBadge } from "@/components/opngw/trend-badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/** A goal: reaching a page or firing a custom event, counted per unique visitor. */
export interface AnalyticsGoal {
  key: string
  label: string
  kind: "page" | "event"
  /** The page path or event name the goal matches. */
  match: string
  /** Unique visitors who converted. */
  visitors: number
  /** Total completions (an event can fire several times per visit). */
  completions: number
  /** The conversion rate (0–1) in the comparison period. */
  previousRate?: number
}

/** One property of a custom event with its values, e.g. `plan: pro, team, …`. */
export interface EventProperty {
  name: string
  values: { value: string; count: number }[]
}

/** The texts of the goals view. */
export interface GoalsAndEventsLabels {
  goals: string
  goal: string
  uniques: string
  total: string
  conversion: string
  change: string
  page: string
  event: string
  properties: string
  noProperties: string
  /** `{goal}` in the properties header. */
  propertiesOf: string
  empty: string
  filter: string
  /** Accessible name of a goal row: `{goal}`. */
  select: string
  pp: string
}

export const GOALS_AND_EVENTS_LABELS: GoalsAndEventsLabels = {
  goals: "Goals",
  goal: "Goal",
  uniques: "Uniques",
  total: "Total",
  conversion: "Conversion",
  change: "Change",
  page: "Page",
  event: "Event",
  properties: "Properties",
  noProperties: "This goal has no event properties.",
  propertiesOf: "Properties of {goal}",
  empty: "No goals yet",
  filter: "Filter",
  select: "Show the properties of {goal}",
  pp: "{value} pp",
}

/**
 * Goals and custom events of a web-analytics dashboard: per goal the unique conversions, total
 * completions, the conversion rate against all visitors and its change in percentage points;
 * selecting an event goal breaks it down by its properties (plan, button, file…). `onFilter`
 * narrows the dashboard to the goal's page or event. Prop-driven, aggregates only.
 */
export function GoalsAndEvents({
  goals,
  totalVisitors,
  properties = {},
  selected: selectedProp,
  defaultSelected,
  onSelectedChange,
  onFilter,
  locale = "en-US",
  labels: custom,
  className,
}: {
  goals: AnalyticsGoal[]
  /** All visitors of the period, the base of the conversion rate. */
  totalVisitors: number
  /** Event properties per goal key. */
  properties?: Record<string, EventProperty[]>
  selected?: string
  defaultSelected?: string
  onSelectedChange?: (key: string) => void
  /** Filter the dashboard: `page` or `event` = `match`. */
  onFilter?: (dimension: "page" | "event", value: string) => void
  locale?: string
  labels?: Partial<GoalsAndEventsLabels>
  className?: string
}) {
  const labels = { ...GOALS_AND_EVENTS_LABELS, ...custom }
  const [selectedState, setSelectedState] = React.useState(
    defaultSelected ?? goals.find((g) => properties[g.key]?.length)?.key
  )
  const selectedKey = selectedProp ?? selectedState
  const selected = goals.find((g) => g.key === selectedKey)
  const props = selected ? (properties[selected.key] ?? []) : []
  const [propName, setPropName] = React.useState<string | undefined>()
  const prop = props.find((p) => p.name === propName) ?? props[0]
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const percent = new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
    maximumFractionDigits: 1,
  })
  const oneDecimal = new Intl.NumberFormat(locale ?? "en-US", {
    maximumFractionDigits: 1,
  })
  const rate = (g: AnalyticsGoal) =>
    totalVisitors > 0 ? g.visitors / totalVisitors : 0
  const select = (key: string) => {
    setSelectedState(key)
    setPropName(undefined)
    onSelectedChange?.(key)
  }

  return (
    <div
      data-slot="goals-and-events"
      className={cn(
        "grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]",
        className
      )}
    >
      <Card className="min-w-0 gap-2 px-4 py-4">
        <h3 className="text-sm font-medium">{labels.goals}</h3>
        {goals.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {labels.empty}
          </p>
        ) : (
          <div className="relative max-w-full min-w-0 overflow-x-auto">
            <table className="w-full min-w-[32rem] border-separate border-spacing-y-0.5 text-sm">
              <caption className="sr-only">{labels.goals}</caption>
              <thead>
                <tr className="text-xs text-muted-foreground">
                  <th scope="col" className="w-2/5 pb-1 text-left font-normal">
                    {labels.goal}
                  </th>
                  <th scope="col" className="pb-1 text-right font-normal">
                    {labels.uniques}
                  </th>
                  <th scope="col" className="pb-1 text-right font-normal">
                    {labels.total}
                  </th>
                  <th scope="col" className="pb-1 text-right font-normal">
                    {labels.conversion}
                  </th>
                  <th scope="col" className="pb-1 text-right font-normal">
                    {labels.change}
                  </th>
                  {onFilter && (
                    <th scope="col" className="w-8 pb-1">
                      <span className="sr-only">{labels.filter}</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {goals.map((g) => {
                  const r = rate(g)
                  const change = changeOf(r, g.previousRate, true)
                  const Icon =
                    g.kind === "event" ? MousePointerClickIcon : FileTextIcon
                  const on = g.key === selectedKey
                  return (
                    <tr
                      key={g.key}
                      className={cn("relative", on && "[&>td]:bg-muted/60")}
                    >
                      <td className="max-w-0 rounded-l-md py-0">
                        <span
                          aria-hidden
                          className="absolute inset-y-0.5 left-0 rounded-md"
                          style={{
                            width: `${Math.max(0.5, r * 100)}%`,
                            background:
                              "color-mix(in oklch, var(--chart-2) 18%, transparent)",
                          }}
                        />
                        <button
                          type="button"
                          aria-pressed={on}
                          aria-label={fillLabel(labels.select, {
                            goal: g.label,
                          })}
                          onClick={() => select(g.key)}
                          className="relative flex h-9 w-full min-w-0 items-center gap-2 rounded-md px-2 text-left outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        >
                          <Icon
                            aria-hidden
                            className="size-3.5 shrink-0 text-muted-foreground"
                          />
                          <span className="flex min-w-0 flex-col">
                            <span className="truncate font-medium">
                              {g.label}
                            </span>
                            <span className="truncate font-mono text-[11px] text-muted-foreground">
                              {g.kind === "event" ? labels.event : labels.page}:{" "}
                              {g.match}
                            </span>
                          </span>
                        </button>
                      </td>
                      <td className="text-right tabular-nums">
                        {number.format(g.visitors)}
                      </td>
                      <td className="text-right text-muted-foreground tabular-nums">
                        {number.format(g.completions)}
                      </td>
                      <td className="text-right font-medium tabular-nums">
                        {percent.format(r)}
                      </td>
                      <td
                        className={cn(
                          "text-right",
                          !onFilter && "rounded-r-md"
                        )}
                      >
                        {change && (
                          <TrendBadge
                            value={fillLabel(labels.pp, {
                              value: oneDecimal.format(Math.abs(change.delta)),
                            })}
                            direction={change.direction}
                          />
                        )}
                      </td>
                      {onFilter && (
                        <td className="rounded-r-md text-right">
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`${labels.filter}: ${g.label}`}
                            onClick={() => onFilter(g.kind, g.match)}
                          >
                            <FilterIcon />
                          </Button>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Card className="gap-3 px-4 py-4">
        <h3 className="text-sm font-medium">
          {selected
            ? fillLabel(labels.propertiesOf, { goal: selected.label })
            : labels.properties}
        </h3>
        {!prop ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {labels.noProperties}
          </p>
        ) : (
          <>
            {props.length > 1 && (
              <div
                role="group"
                aria-label={labels.properties}
                className="inline-flex w-fit flex-wrap items-center gap-0.5 rounded-lg bg-muted p-0.5"
              >
                {props.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    aria-pressed={p.name === prop.name}
                    onClick={() => setPropName(p.name)}
                    className={cn(
                      "h-6 rounded-md px-2 font-mono text-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                      p.name === prop.name
                        ? "bg-background text-foreground shadow-xs ring-1 ring-foreground/10"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            )}
            <PropertyTable property={prop} number={number} percent={percent} />
          </>
        )}
      </Card>
    </div>
  )
}

/** The values of one event property with share bars. */
function PropertyTable({
  property,
  number,
  percent,
}: {
  property: EventProperty
  number: Intl.NumberFormat
  percent: Intl.NumberFormat
}) {
  const total = property.values.reduce((s, v) => s + v.count, 0)
  const rows = [...property.values].sort((a, b) => b.count - a.count)
  return (
    <table className="w-full table-fixed border-separate border-spacing-y-0.5 text-sm">
      <caption className="sr-only">{property.name}</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">{property.name}</th>
          <th scope="col">#</th>
          <th scope="col">%</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((v) => {
          const share = total ? v.count / total : 0
          return (
            <tr key={v.value} className="relative">
              <td className="max-w-0">
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 rounded-md"
                  style={{
                    width: `${Math.max(0.5, share * 100)}%`,
                    background:
                      "color-mix(in oklch, var(--chart-3) 18%, transparent)",
                  }}
                />
                <span className="relative block h-7 truncate px-2 leading-7">
                  {v.value}
                </span>
              </td>
              <td className="w-16 text-right font-medium tabular-nums">
                {number.format(v.count)}
              </td>
              <td className="w-14 text-right text-xs text-muted-foreground tabular-nums">
                {percent.format(share)}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
