"use client"

import { MedalIcon } from "lucide-react"
import * as React from "react"

import { BarChartCard } from "@/components/opngw/bar-chart-card"
import {
  type ActivityType,
  ACTIVITY_LABELS,
  type CrmActivity,
  type CrmDeal,
  type CrmPipeline,
  type CrmUser,
  daysBetween,
  dealProbability,
  formatDate,
  formatMoney,
  formatNumber,
  formatPercent,
  mergeLabels,
} from "@/components/opngw/crm"
import { FunnelChart, type FunnelStep } from "@/components/opngw/funnel-chart"
import { StatCard } from "@/components/opngw/stat-card"
import { TimeSeriesCard } from "@/components/opngw/time-series-card"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { WidgetFrame } from "@/components/opngw/widget-frame"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------------------------------------
 * Metrics
 * ---------------------------------------------------------------------------------------------- */

const stageKind = (deal: CrmDeal, pipelines: CrmPipeline[]) =>
  pipelines
    .find((p) => p.id === deal.pipelineId)
    ?.stages.find((s) => s.id === deal.stageId)?.kind ?? "open"

/** Sales KPIs of deals closed between `from` and `to` (ISO dates, inclusive). */
export function salesMetrics(
  deals: CrmDeal[],
  pipelines: CrmPipeline[],
  from: string,
  to: string
) {
  const closed = deals.filter(
    (d) =>
      stageKind(d, pipelines) !== "open" &&
      d.closeDate >= from &&
      d.closeDate <= to
  )
  const won = closed.filter((d) => stageKind(d, pipelines) === "won")
  const open = deals.filter((d) => stageKind(d, pipelines) === "open")
  return {
    won: won.length,
    lost: closed.length - won.length,
    wonAmount: won.reduce((s, d) => s + d.amount, 0),
    winRate: closed.length ? won.length / closed.length : 0,
    averageDeal: won.length
      ? won.reduce((s, d) => s + d.amount, 0) / won.length
      : 0,
    cycleDays: won.length
      ? won.reduce((s, d) => s + daysBetween(d.createdAt, d.closeDate), 0) /
        won.length
      : 0,
    pipeline: open.reduce((s, d) => s + d.amount, 0),
    weighted: open.reduce(
      (s, d) =>
        s +
        d.amount *
          dealProbability(
            d,
            pipelines.find((p) => p.id === d.pipelineId)
          ),
      0
    ),
  }
}

function shift(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function trend(
  current: number,
  previous: number,
  locale: string,
  good: "up" | "down" = "up"
) {
  if (!previous) return undefined
  const change = (current - previous) / previous
  return {
    value: formatPercent(Math.abs(change), locale),
    direction:
      Math.abs(change) < 0.005
        ? ("flat" as const)
        : change > 0
          ? ("up" as const)
          : ("down" as const),
    goodDirection: good,
  }
}

/* ------------------------------------------------------------------------------------------------
 * Labels
 * ---------------------------------------------------------------------------------------------- */

/** The texts of the sales widgets. */
export interface SalesDashboardLabels {
  activityTypes: Record<ActivityType, string>
  winRate: string
  averageDeal: string
  cycle: string
  /** `{days}`. */
  cycleValue: string
  pipelineValue: string
  wonRevenue: string
  vsPrevious: string
  pipelineByStage: string
  pipelineByStageHint: string
  modes: { amount: string; count: string; weighted: string }
  wonLost: string
  wonLostHint: string
  won: string
  lost: string
  activitiesPerRep: string
  activitiesHint: string
  leaderboard: string
  leaderboardMetrics: { won: string; deals: string; activities: string }
  funnel: string
  funnelHint: string
  empty: string
  days: string
}

export const SALES_DASHBOARD_LABELS: SalesDashboardLabels = {
  activityTypes: ACTIVITY_LABELS,
  winRate: "Win rate",
  averageDeal: "Average deal size",
  cycle: "Sales cycle",
  cycleValue: "{days} days",
  pipelineValue: "Open pipeline",
  wonRevenue: "Won revenue",
  vsPrevious: "vs. previous period",
  pipelineByStage: "Pipeline by stage",
  pipelineByStageHint: "Open deals per stage",
  modes: { amount: "Amount", count: "Deals", weighted: "Weighted" },
  wonLost: "Won and lost",
  wonLostHint: "Closed deals per month",
  won: "Won",
  lost: "Lost",
  activitiesPerRep: "Activities per rep",
  activitiesHint: "Logged in the period, by type",
  leaderboard: "Leaderboard",
  leaderboardMetrics: {
    won: "Won revenue",
    deals: "Deals won",
    activities: "Activities",
  },
  funnel: "Conversion funnel",
  funnelHint: "Lead to won deal",
  empty: "No data for this period",
  days: "days",
}

interface Common {
  locale?: string
  currency?: string
  labels?: Partial<SalesDashboardLabels>
  className?: string
}

/* ------------------------------------------------------------------------------------------------
 * Widgets
 * ---------------------------------------------------------------------------------------------- */

/**
 * The KPI row of a sales dashboard: won revenue, win rate, average deal size, sales cycle length
 * and open pipeline for the last `days` days, each with the change against the period before.
 * Variants: `metrics` picks and orders the tiles.
 */
export function SalesKpis({
  deals,
  pipelines,
  now,
  days = 90,
  metrics = ["wonRevenue", "winRate", "averageDeal", "cycle", "pipelineValue"],
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: Common & {
  deals: CrmDeal[]
  pipelines: CrmPipeline[]
  /** ISO date of today. */
  now: string
  days?: number
  metrics?: (
    "wonRevenue" | "winRate" | "averageDeal" | "cycle" | "pipelineValue"
  )[]
}) {
  const labels = mergeLabels(SALES_DASHBOARD_LABELS, custom)
  const to = now.slice(0, 10)
  const from = shift(to, -days)
  const cur = salesMetrics(deals, pipelines, from, to)
  const prev = salesMetrics(
    deals,
    pipelines,
    shift(from, -days),
    shift(from, -1)
  )
  const money = (n: number) =>
    formatMoney(n, { locale, currency, compact: true })
  const tiles = {
    wonRevenue: (
      <StatCard
        key="w"
        label={labels.wonRevenue}
        value={money(cur.wonAmount)}
        trend={trend(cur.wonAmount, prev.wonAmount, locale)}
        hint={labels.vsPrevious}
      />
    ),
    winRate: (
      <StatCard
        key="r"
        label={labels.winRate}
        value={formatPercent(cur.winRate, locale)}
        trend={trend(cur.winRate, prev.winRate, locale)}
        hint={labels.vsPrevious}
      />
    ),
    averageDeal: (
      <StatCard
        key="a"
        label={labels.averageDeal}
        value={money(cur.averageDeal)}
        trend={trend(cur.averageDeal, prev.averageDeal, locale)}
        hint={labels.vsPrevious}
      />
    ),
    cycle: (
      <StatCard
        key="c"
        label={labels.cycle}
        value={formatNumber(Math.round(cur.cycleDays), locale)}
        unit={labels.days}
        trend={trend(cur.cycleDays, prev.cycleDays, locale, "down")}
        hint={labels.vsPrevious}
      />
    ),
    pipelineValue: (
      <StatCard
        key="p"
        label={labels.pipelineValue}
        value={money(cur.pipeline)}
        hint={`${labels.modes.weighted}: ${money(cur.weighted)}`}
      />
    ),
  }
  return (
    <div
      data-slot="sales-kpis"
      className={cn("grid gap-3 sm:grid-cols-2 lg:grid-cols-5", className)}
    >
      {metrics.map((m) => tiles[m])}
    </div>
  )
}

/**
 * Open pipeline per stage as horizontal bars: amount, number of deals or weighted amount
 * (switchable with `mode` or the built-in toggle).
 */
export function PipelineByStageWidget({
  deals,
  pipeline,
  mode: modeProp,
  defaultMode = "amount",
  toggle = true,
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: Common & {
  deals: CrmDeal[]
  pipeline: CrmPipeline
  mode?: "amount" | "count" | "weighted"
  defaultMode?: "amount" | "count" | "weighted"
  toggle?: boolean
}) {
  const labels = mergeLabels(SALES_DASHBOARD_LABELS, custom)
  const [own, setOwn] = React.useState(defaultMode)
  const mode = modeProp ?? own
  const data = pipeline.stages
    .filter((s) => s.kind === "open")
    .map((s) => {
      const list = deals.filter(
        (d) => d.pipelineId === pipeline.id && d.stageId === s.id
      )
      return {
        key: s.id,
        label: s.name,
        value:
          mode === "count"
            ? list.length
            : Math.round(
                list.reduce(
                  (sum, d) =>
                    sum + d.amount * (mode === "weighted" ? s.probability : 1),
                  0
                )
              ),
      }
    })
  return (
    <BarChartCard
      title={labels.pipelineByStage}
      description={`${labels.pipelineByStageHint} · ${pipeline.name}`}
      data={data}
      orientation="horizontal"
      showValues
      labelWidth={96}
      color="var(--chart-1)"
      formatValue={(v) =>
        mode === "count"
          ? formatNumber(v, locale)
          : formatMoney(v, { locale, currency, compact: true })
      }
      action={
        toggle && !modeProp ? (
          <div
            role="radiogroup"
            aria-label={labels.pipelineByStage}
            className="flex rounded-md bg-muted p-0.5"
          >
            {(["amount", "weighted", "count"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                onClick={() => setOwn(m)}
                className={cn(
                  "h-6 rounded px-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  mode === m
                    ? "bg-background shadow-sm"
                    : "text-muted-foreground"
                )}
              >
                {labels.modes[m]}
              </button>
            ))}
          </div>
        ) : undefined
      }
      className={className}
    />
  )
}

/** Won and lost deals per month as bars (count or amount) over the last `months` months. */
export function WonLostWidget({
  deals,
  pipelines,
  now,
  months = 6,
  measure = "count",
  kind = "bar",
  locale = "en-US",
  labels: custom,
  className,
}: Common & {
  deals: CrmDeal[]
  pipelines: CrmPipeline[]
  now: string
  months?: number
  measure?: "count" | "amount"
  kind?: "bar" | "line" | "area"
}) {
  const labels = mergeLabels(SALES_DASHBOARD_LABELS, custom)
  const end = new Date(`${now.slice(0, 7)}-01T00:00:00Z`)
  const data = Array.from({ length: months }, (_, i) => {
    const d = new Date(end)
    d.setUTCMonth(d.getUTCMonth() - (months - 1 - i))
    const key = d.toISOString().slice(0, 7)
    const inMonth = deals.filter((x) => x.closeDate.startsWith(key))
    const sum = (kindOf: "won" | "lost") =>
      inMonth
        .filter((x) => stageKind(x, pipelines) === kindOf)
        .reduce((s, x) => s + (measure === "count" ? 1 : x.amount), 0)
    return {
      month: formatDate(`${key}-01`, locale, { month: "short" }),
      won: sum("won"),
      lost: sum("lost"),
    }
  })
  return (
    <TimeSeriesCard
      title={labels.wonLost}
      description={labels.wonLostHint}
      data={data}
      xKey="month"
      kind={kind}
      legend
      series={[
        { key: "won", label: labels.won, color: "var(--chart-2)" },
        { key: "lost", label: labels.lost, color: "var(--chart-5)" },
      ]}
      className={className}
    />
  )
}

/** Activities per rep since `from`, stacked by type (calls, emails, meetings …). */
export function ActivitiesPerRepWidget({
  activities,
  users,
  from,
  types = ["call", "email", "meeting", "note"],
  labels: custom,
  className,
}: Common & {
  activities: CrmActivity[]
  users: CrmUser[]
  /** ISO date; earlier activities are not counted. */
  from: string
  types?: ActivityType[]
}) {
  const labels = mergeLabels(SALES_DASHBOARD_LABELS, custom)
  const data = users
    .map((u) => {
      const mine = activities.filter((a) => a.actorId === u.id && a.at >= from)
      return {
        rep: u.name.split(" ")[0]!,
        ...Object.fromEntries(
          types.map((t) => [t, mine.filter((a) => a.type === t).length])
        ),
      }
    })
    .filter((row) =>
      types.some((t) => (row as Record<string, number | string>)[t] !== 0)
    )
  return (
    <TimeSeriesCard
      title={labels.activitiesPerRep}
      description={labels.activitiesHint}
      data={data}
      xKey="rep"
      kind="bar"
      stacked
      legend
      series={types.map((t, i) => ({
        key: t,
        label: labels.activityTypes[t],
        color: `var(--chart-${(i % 5) + 1})`,
      }))}
      className={className}
    />
  )
}

/** A ranked list of reps by won revenue, deals won or activities, with bars and medals. */
export function LeaderboardWidget({
  deals,
  pipelines,
  activities = [],
  users,
  from,
  metric: metricProp,
  defaultMetric = "won",
  limit = 8,
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: Common & {
  deals: CrmDeal[]
  pipelines: CrmPipeline[]
  activities?: CrmActivity[]
  users: CrmUser[]
  /** ISO date; the period starts here. */
  from: string
  metric?: "won" | "deals" | "activities"
  defaultMetric?: "won" | "deals" | "activities"
  limit?: number
}) {
  const labels = mergeLabels(SALES_DASHBOARD_LABELS, custom)
  const [own, setOwn] = React.useState(defaultMetric)
  const metric = metricProp ?? own
  const rows = users
    .map((u) => {
      const won = deals.filter(
        (d) =>
          d.ownerId === u.id &&
          d.closeDate >= from &&
          stageKind(d, pipelines) === "won"
      )
      const value =
        metric === "won"
          ? won.reduce((s, d) => s + d.amount, 0)
          : metric === "deals"
            ? won.length
            : activities.filter((a) => a.actorId === u.id && a.at >= from)
                .length
      return { user: u, value }
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, limit)
  const max = Math.max(1, ...rows.map((r) => r.value))
  const medal = ["text-warning", "text-muted-foreground", "text-chart-5"]
  return (
    <WidgetFrame
      title={labels.leaderboard}
      description={labels.leaderboardMetrics[metric]}
      state={rows.length ? "ready" : "empty"}
      labels={{ empty: labels.empty }}
      toolbar={
        !metricProp ? (
          <div
            role="radiogroup"
            aria-label={labels.leaderboard}
            className="flex rounded-md bg-muted p-0.5"
          >
            {(["won", "deals", "activities"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={metric === m}
                onClick={() => setOwn(m)}
                className={cn(
                  "h-6 rounded px-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  metric === m
                    ? "bg-background shadow-sm"
                    : "text-muted-foreground"
                )}
              >
                {labels.leaderboardMetrics[m]}
              </button>
            ))}
          </div>
        ) : undefined
      }
      className={className}
    >
      <ol className="flex flex-col gap-2.5">
        {rows.map((r, i) => (
          <li key={r.user.id} className="flex items-center gap-3">
            <span className="w-5 text-center text-sm font-semibold text-muted-foreground tabular-nums">
              {i < 3 ? (
                <MedalIcon
                  className={cn("mx-auto size-4", medal[i])}
                  aria-label={`#${i + 1}`}
                />
              ) : (
                i + 1
              )}
            </span>
            <UserAvatar
              name={r.user.name}
              email={r.user.email}
              className="size-7 rounded-full *:rounded-full"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-medium">
                  {r.user.name}
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  {metric === "won"
                    ? formatMoney(r.value, { locale, currency, compact: true })
                    : formatNumber(r.value, locale)}
                </span>
              </div>
              <div
                className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"
                aria-hidden
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(r.value / max) * 100}%`,
                    background: "var(--chart-1)",
                  }}
                />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </WidgetFrame>
  )
}

/** The conversion funnel lead → MQL → SQL → deal → won, as counts with step and total shares. */
export function ConversionFunnelWidget({
  steps,
  locale = "en-US",
  labels: custom,
  className,
}: Common & {
  /** The stages with their counts, in order. */
  steps: FunnelStep[]
}) {
  const labels = mergeLabels(SALES_DASHBOARD_LABELS, custom)
  return (
    <WidgetFrame
      title={labels.funnel}
      description={labels.funnelHint}
      className={className}
    >
      <FunnelChart steps={steps} formatValue={(v) => formatNumber(v, locale)} />
    </WidgetFrame>
  )
}
