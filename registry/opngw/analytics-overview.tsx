import {
  changeOf,
  fillLabel,
  formatDuration,
} from "@/components/opngw/analytics-format"
import {
  LiveIndicator,
  type LiveState,
} from "@/components/opngw/live-indicator"
import { StatCard } from "@/components/opngw/stat-card"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/** How a metric's value is read: a count, a rate in 0–1 or a duration in seconds. */
export type AnalyticsMetricKind = "count" | "rate" | "duration"

/** One KPI of the overview strip. */
export interface AnalyticsMetric {
  /** e.g. `visitors`; also the key of its default label in `labels`. */
  key: string
  /** Overrides the label from `labels[key]`. */
  label?: string
  value: number
  /** The same metric in the comparison period; shows the change. */
  previous?: number
  /** Values over the period, oldest first, for the sparkline. */
  points?: number[]
  kind?: AnalyticsMetricKind
  /** The direction that counts as an improvement (bounce rate: `down`). */
  goodDirection?: "up" | "down" | "none"
}

/** The texts of the overview strip. */
export interface AnalyticsOverviewLabels {
  visitors: string
  visits: string
  pageviews: string
  bounceRate: string
  visitDuration: string
  liveNow: string
  /** Hint under a value: `{period}`. */
  vsPrevious: string
  /** A change in percentage points: `{value}`. */
  points: string
  /** The accessible name of the strip. */
  summary: string
}

export const ANALYTICS_OVERVIEW_LABELS: AnalyticsOverviewLabels = {
  visitors: "Visitors",
  visits: "Visits",
  pageviews: "Pageviews",
  bounceRate: "Bounce rate",
  visitDuration: "Visit duration",
  liveNow: "Live now",
  vsPrevious: "vs. {period}",
  points: "{value} pp",
  summary: "Key metrics",
}

/** The five metrics of a web-analytics overview, in the usual order. */
export const ANALYTICS_METRIC_KEYS = [
  "visitors",
  "visits",
  "pageviews",
  "bounceRate",
  "visitDuration",
] as const

/**
 * The KPI strip of a web-analytics dashboard: visitors, visits, pageviews, bounce rate and visit
 * duration (or any metrics you pass), each with its change against the comparison period (green
 * or red by its good direction) and a sparkline; a "live now" tile with the number of current
 * visitors in front. Aggregates only, no personal data. Renders on the server.
 */
export function AnalyticsOverview({
  metrics,
  live,
  liveState = "connected",
  previousLabel = "previous period",
  locale = "en-US",
  labels: custom,
  className,
}: {
  metrics: AnalyticsMetric[]
  /** Visitors right now; leaves the live tile out when undefined. */
  live?: number
  liveState?: LiveState
  /** The comparison period in the hint, e.g. "previous 30 days". */
  previousLabel?: string
  /** Formats numbers and percentages. */
  locale?: string
  labels?: Partial<AnalyticsOverviewLabels>
  className?: string
}) {
  const labels = { ...ANALYTICS_OVERVIEW_LABELS, ...custom }
  const compact = new Intl.NumberFormat(locale ?? "en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  })
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const percent = new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
    maximumFractionDigits: 1,
  })
  const oneDecimal = new Intl.NumberFormat(locale ?? "en-US", {
    maximumFractionDigits: 1,
  })
  const display = (kind: AnalyticsMetricKind, value: number) =>
    kind === "rate"
      ? percent.format(value)
      : kind === "duration"
        ? formatDuration(value)
        : value >= 10_000
          ? compact.format(value)
          : number.format(value)
  return (
    <section
      aria-label={labels.summary}
      data-slot="analytics-overview"
      className={cn(
        "grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
        className
      )}
    >
      {live !== undefined && (
        <Card className="justify-between gap-2 px-4 py-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-muted-foreground">
              {labels.liveNow}
            </span>
            <LiveIndicator state={liveState} />
          </div>
          <span className="text-2xl font-semibold tabular-nums">
            {number.format(live)}
          </span>
          <span className="text-xs text-muted-foreground">
            {labels.visitors}
          </span>
        </Card>
      )}
      {metrics.map((m) => {
        const kind = m.kind ?? "count"
        const change = changeOf(m.value, m.previous, kind === "rate")
        const label =
          m.label ??
          (labels as unknown as Record<string, string>)[m.key] ??
          m.key
        const delta = change
          ? kind === "rate"
            ? fillLabel(labels.points, {
                value: oneDecimal.format(Math.abs(change.delta)),
              })
            : percent.format(Math.abs(change.delta))
          : undefined
        return (
          <StatCard
            key={m.key}
            label={label}
            value={display(kind, m.value)}
            trend={
              change && delta
                ? {
                    value: delta,
                    direction: change.direction,
                    goodDirection: m.goodDirection ?? "up",
                  }
                : undefined
            }
            hint={
              m.previous !== undefined
                ? fillLabel(labels.vsPrevious, { period: previousLabel })
                : undefined
            }
            points={m.points}
            kind={kind === "count" ? "area" : "line"}
            format={(v) => display(kind, v)}
          />
        )
      })}
    </section>
  )
}
