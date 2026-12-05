"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import * as React from "react"
import { Bar, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts"

import {
  byId,
  type CrmDeal,
  type CrmPipeline,
  type CrmUser,
  fill,
  FORECAST_LABELS,
  type ForecastCategory,
  forecastCategory,
  formatDate,
  formatMoney,
  formatPercent,
  mergeLabels,
} from "@/components/opngw/crm"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

export type ForecastPeriod = "month" | "quarter"

/** The forecast categories that count, in stacking order. */
const CATEGORIES = ["won", "commit", "best", "pipeline"] as const
type Counted = (typeof CATEGORIES)[number]

const COLORS: Record<Counted, string> = {
  won: "var(--chart-1)",
  commit: "var(--chart-2)",
  best: "var(--chart-3)",
  pipeline: "var(--chart-4)",
}

/** The key of the period a date falls in: "2026-11" or "2026-Q4". */
export function periodKey(date: string, period: ForecastPeriod) {
  const month = Number(date.slice(5, 7))
  return period === "month"
    ? date.slice(0, 7)
    : `${date.slice(0, 4)}-Q${Math.ceil(month / 3)}`
}

/** The next (or previous, `step` −1) period key. */
export function shiftPeriod(key: string, period: ForecastPeriod, step: number) {
  const year = Number(key.slice(0, 4))
  if (period === "month") {
    const index = year * 12 + Number(key.slice(5, 7)) - 1 + step
    return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`
  }
  const index = year * 4 + Number(key.slice(6)) - 1 + step
  return `${Math.floor(index / 4)}-Q${(index % 4) + 1}`
}

/** Sums of the deals closing in a period, per forecast category. */
export function forecastTotals(
  deals: CrmDeal[],
  pipelines: CrmPipeline[],
  key: string,
  period: ForecastPeriod
): Record<Counted, number> {
  const totals: Record<Counted, number> = {
    won: 0,
    commit: 0,
    best: 0,
    pipeline: 0,
  }
  for (const d of deals) {
    if (periodKey(d.closeDate, period) !== key) continue
    const c = forecastCategory(
      d,
      pipelines.find((p) => p.id === d.pipelineId)
    )
    if (c !== "omitted") totals[c] += d.amount
  }
  return totals
}

/** The texts of the forecast. */
export interface DealForecastLabels {
  categories: Record<ForecastCategory, string>
  title: string
  period: string
  previous: string
  next: string
  month: string
  quarter: string
  quota: string
  attainment: string
  /** Won + commit. */
  forecast: string
  gap: string
  /** `{share}` of quota. */
  ofQuota: string
  rep: string
  total: string
  chart: string
  deals: string
  /** `{category}` deals closing in `{period}`. */
  dealsIn: string
  noDeals: string
  setCategory: string
  team: string
  allTeams: string
}

export const DEAL_FORECAST_LABELS: DealForecastLabels = {
  categories: FORECAST_LABELS,
  title: "Forecast",
  period: "Period",
  previous: "Previous period",
  next: "Next period",
  month: "Month",
  quarter: "Quarter",
  quota: "Quota",
  attainment: "Attainment",
  forecast: "Forecast",
  gap: "Gap to quota",
  ofQuota: "{share} of quota",
  rep: "Rep",
  total: "Team total",
  chart: "Forecast by period",
  deals: "Deals",
  dealsIn: "{category} · {period}",
  noDeals: "No deals in this category.",
  setCategory: "Forecast category of {name}",
  team: "Team",
  allTeams: "All teams",
}

/**
 * A sales forecast (HubSpot / Salesforce forecast view) for a month or quarter: closed won,
 * commit, best case and pipeline against the quota as a stacked bar with the quota marker and the
 * gap, a per-rep breakdown with attainment, a chart over the surrounding periods (stacked bars
 * with the quota line), and the deals of a chosen category with a category picker per deal
 * (`onForecastChange`).
 *
 * Categories come from the deal's `forecast` or from its stage probability. Variants: `period`
 * month or quarter; `sections` picks summary, reps, chart and deals; `chartPeriods` the bars.
 */
export function DealForecast({
  deals,
  pipelines,
  users = [],
  quotas,
  period: periodProp,
  defaultPeriod = "quarter",
  onPeriodChange,
  periodKey: keyProp,
  defaultPeriodKey,
  onPeriodKeyChange,
  onForecastChange,
  onOpenDeal,
  sections = ["summary", "reps", "chart", "deals"],
  chartPeriods = 6,
  teamFilter = true,
  now,
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: {
  deals: CrmDeal[]
  pipelines: CrmPipeline[]
  users?: CrmUser[]
  /** Quota per rep and period: `quotas(userId, period, key)`. */
  quotas: (userId: string, period: ForecastPeriod, key: string) => number
  period?: ForecastPeriod
  defaultPeriod?: ForecastPeriod
  onPeriodChange?: (period: ForecastPeriod) => void
  periodKey?: string
  defaultPeriodKey?: string
  onPeriodKeyChange?: (key: string) => void
  onForecastChange?: (dealId: string, category: ForecastCategory) => void
  onOpenDeal?: (dealId: string) => void
  sections?: ("summary" | "reps" | "chart" | "deals")[]
  chartPeriods?: number
  /** A team select when users have teams. */
  teamFilter?: boolean
  /** ISO date of today: the default period. */
  now: string
  locale?: string
  currency?: string
  labels?: Partial<DealForecastLabels>
  className?: string
}) {
  const labels = mergeLabels(DEAL_FORECAST_LABELS, custom)
  const [ownPeriod, setOwnPeriod] =
    React.useState<ForecastPeriod>(defaultPeriod)
  const period = periodProp ?? ownPeriod
  const [ownKey, setOwnKey] = React.useState<string>(
    defaultPeriodKey ?? periodKey(now, period)
  )
  const rawKey = keyProp ?? ownKey
  // Switching month ↔ quarter keeps the period that contains the chosen one.
  const key =
    period === "quarter" && !rawKey.includes("Q")
      ? periodKey(`${rawKey}-01`, "quarter")
      : period === "month" && rawKey.includes("Q")
        ? `${rawKey.slice(0, 4)}-${String((Number(rawKey.slice(6)) - 1) * 3 + 1).padStart(2, "0")}`
        : rawKey
  const [team, setTeam] = React.useState("")
  const [category, setCategory] = React.useState<Counted>("commit")

  const teams = [
    ...new Set(users.map((u) => u.team).filter(Boolean)),
  ] as string[]
  const reps = users.filter(
    (u) => (!team || u.team === team) && deals.some((d) => d.ownerId === u.id)
  )
  const repIds = new Set(reps.map((r) => r.id))
  const scoped = deals.filter((d) => repIds.has(d.ownerId))
  const money = (n: number, compact = false) =>
    formatMoney(n, { locale, currency, compact })

  function setKey(next: string) {
    setOwnKey(next)
    onPeriodKeyChange?.(next)
  }
  function setPeriod(next: ForecastPeriod) {
    setOwnPeriod(next)
    onPeriodChange?.(next)
    setKey(
      next === "quarter"
        ? periodKey(`${key}-01`, "quarter")
        : `${key.slice(0, 4)}-${String((Number(key.slice(6)) - 1) * 3 + 1).padStart(2, "0")}`
    )
  }

  const periodLabel = (k: string) =>
    k.includes("Q")
      ? `${k.slice(5)} ${k.slice(0, 4)}`
      : formatDate(`${k}-01`, locale, { month: "short", year: "numeric" })

  const totals = forecastTotals(scoped, pipelines, key, period)
  const quota = reps.reduce((s, r) => s + quotas(r.id, period, key), 0)
  const committed = totals.won + totals.commit
  const all = committed + totals.best + totals.pipeline
  const scale = Math.max(quota, all) || 1

  const chartData = Array.from({ length: chartPeriods }, (_, i) => {
    const k = shiftPeriod(key, period, i - Math.floor(chartPeriods / 2))
    const t = forecastTotals(scoped, pipelines, k, period)
    return {
      period: periodLabel(k),
      ...t,
      quota: reps.reduce((s, r) => s + quotas(r.id, period, k), 0),
    }
  })
  const config = {
    ...Object.fromEntries(
      CATEGORIES.map((c) => [
        c,
        { label: labels.categories[c], color: COLORS[c] },
      ])
    ),
    quota: { label: labels.quota, color: "var(--chart-5)" },
  } satisfies ChartConfig

  const categoryDeals = scoped
    .filter(
      (d) =>
        periodKey(d.closeDate, period) === key &&
        forecastCategory(
          d,
          pipelines.find((p) => p.id === d.pipelineId)
        ) === category
    )
    .sort((a, b) => b.amount - a.amount)

  return (
    <section
      data-slot="deal-forecast"
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label={labels.period}
          className="flex items-center gap-1"
        >
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.previous}
            onClick={() => setKey(shiftPeriod(key, period, -1))}
          >
            <ChevronLeftIcon />
          </Button>
          <span
            className="min-w-24 text-center text-sm font-semibold"
            aria-live="polite"
          >
            {periodLabel(key)}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.next}
            onClick={() => setKey(shiftPeriod(key, period, 1))}
          >
            <ChevronRightIcon />
          </Button>
        </div>
        <div
          className="flex rounded-lg bg-muted p-0.5"
          role="radiogroup"
          aria-label={labels.period}
        >
          {(["month", "quarter"] as const).map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={period === p}
              onClick={() => setPeriod(p)}
              className={cn(
                "h-6 rounded-md px-2.5 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                period === p
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground"
              )}
            >
              {labels[p]}
            </button>
          ))}
        </div>
        {teamFilter && teams.length > 1 && (
          <NativeSelect
            size="sm"
            aria-label={labels.team}
            value={team}
            onChange={(e) => setTeam(e.target.value)}
            className="ml-auto"
          >
            <NativeSelectOption value="">{labels.allTeams}</NativeSelectOption>
            {teams.map((t) => (
              <NativeSelectOption key={t} value={t}>
                {t}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        )}
      </div>

      {sections.includes("summary") && (
        <div className="rounded-xl border bg-card p-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <Metric label={labels.quota} value={money(quota)} />
            {CATEGORIES.map((c) => (
              <Metric
                key={c}
                label={labels.categories[c]}
                value={money(totals[c])}
                color={COLORS[c]}
                pressed={category === c}
                onClick={
                  sections.includes("deals") ? () => setCategory(c) : undefined
                }
              />
            ))}
            <Metric
              label={labels.gap}
              value={money(Math.max(0, quota - committed))}
              hint={fill(labels.ofQuota, {
                share: formatPercent(quota ? committed / quota : 0, locale),
              })}
            />
          </div>
          <div
            className="relative mt-4 h-4 overflow-hidden rounded-full bg-muted"
            role="img"
            aria-label={`${labels.forecast}: ${money(committed)} / ${labels.quota}: ${money(quota)}`}
          >
            <div className="flex h-full">
              {CATEGORIES.map((c) => (
                <div
                  key={c}
                  style={{
                    width: `${(totals[c] / scale) * 100}%`,
                    background: COLORS[c],
                  }}
                  title={`${labels.categories[c]}: ${money(totals[c])}`}
                />
              ))}
            </div>
            {quota > 0 && (
              <div
                aria-hidden
                className="absolute inset-y-0 w-0.5 bg-foreground"
                style={{ left: `${(quota / scale) * 100}%` }}
              />
            )}
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {labels.forecast}:{" "}
            <span className="font-medium text-foreground">
              {money(committed)}
            </span>{" "}
            ·{" "}
            {fill(labels.ofQuota, {
              share: formatPercent(quota ? committed / quota : 0, locale),
            })}
          </p>
        </div>
      )}

      {sections.includes("reps") && (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2 text-left font-medium">
                  {labels.rep}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  {labels.quota}
                </th>
                {CATEGORIES.map((c) => (
                  <th
                    key={c}
                    scope="col"
                    className="px-3 py-2 text-right font-medium"
                  >
                    <span className="inline-flex items-center gap-1">
                      <span
                        aria-hidden
                        className="size-2 rounded-full"
                        style={{ background: COLORS[c] }}
                      />
                      {labels.categories[c]}
                    </span>
                  </th>
                ))}
                <th
                  scope="col"
                  className="w-40 px-3 py-2 text-left font-medium"
                >
                  {labels.attainment}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {reps.map((r) => {
                const t = forecastTotals(
                  scoped.filter((d) => d.ownerId === r.id),
                  pipelines,
                  key,
                  period
                )
                const q = quotas(r.id, period, key)
                const share = q ? t.won / q : 0
                const fc = q ? (t.won + t.commit) / q : 0
                return (
                  <tr key={r.id}>
                    <th scope="row" className="px-3 py-2 text-left font-normal">
                      <span className="flex items-center gap-2">
                        <UserAvatar
                          name={r.name}
                          email={r.email}
                          className="size-6 rounded-full *:rounded-full *:text-[0.6rem]"
                        />
                        <span className="truncate">{r.name}</span>
                      </span>
                    </th>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {money(q, true)}
                    </td>
                    {CATEGORIES.map((c) => (
                      <td key={c} className="px-3 py-2 text-right tabular-nums">
                        {money(t[c], true)}
                      </td>
                    ))}
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className="absolute inset-y-0 left-0 opacity-40"
                            style={{
                              width: `${Math.min(1, fc) * 100}%`,
                              background: COLORS.commit,
                            }}
                          />
                          <div
                            className="absolute inset-y-0 left-0"
                            style={{
                              width: `${Math.min(1, share) * 100}%`,
                              background: COLORS.won,
                            }}
                          />
                        </div>
                        <span
                          className={cn(
                            "w-10 text-right text-xs tabular-nums",
                            share >= 1 && "font-semibold text-success"
                          )}
                        >
                          {formatPercent(share, locale)}
                        </span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot className="border-t font-medium">
              <tr>
                <th scope="row" className="px-3 py-2 text-left">
                  {labels.total}
                </th>
                <td className="px-3 py-2 text-right tabular-nums">
                  {money(quota, true)}
                </td>
                {CATEGORIES.map((c) => (
                  <td key={c} className="px-3 py-2 text-right tabular-nums">
                    {money(totals[c], true)}
                  </td>
                ))}
                <td className="px-3 py-2 text-xs tabular-nums">
                  {formatPercent(quota ? totals.won / quota : 0, locale)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {sections.includes("chart") && (
        <figure className="rounded-xl border bg-card p-4">
          <figcaption className="mb-2 text-sm font-semibold">
            {labels.chart}
          </figcaption>
          <ChartContainer config={config} className="aspect-auto h-64 w-full">
            <ComposedChart data={chartData} margin={{ left: 0, right: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="period"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={56}
                tickFormatter={(v: number) => money(v, true)}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              {CATEGORIES.map((c, i) => (
                <Bar
                  key={c}
                  dataKey={c}
                  stackId="f"
                  fill={`var(--color-${c})`}
                  radius={i === CATEGORIES.length - 1 ? [3, 3, 0, 0] : 0}
                  isAnimationActive={false}
                />
              ))}
              <Line
                dataKey="quota"
                type="stepAfter"
                stroke="var(--color-quota)"
                strokeWidth={2}
                strokeDasharray="4 3"
                dot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ChartContainer>
        </figure>
      )}

      {sections.includes("deals") && (
        <div className="rounded-xl border bg-card">
          <h3 className="border-b px-3 py-2 text-sm font-semibold">
            {fill(labels.dealsIn, {
              category: labels.categories[category],
              period: periodLabel(key),
            })}
          </h3>
          {categoryDeals.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              {labels.noDeals}
            </p>
          ) : (
            <ul className="divide-y">
              {categoryDeals.map((d) => {
                const owner = byId(users, d.ownerId)
                const current = forecastCategory(
                  d,
                  pipelines.find((p) => p.id === d.pipelineId)
                )
                return (
                  <li
                    key={d.id}
                    className="flex items-center gap-3 px-3 py-2 text-sm"
                  >
                    {owner && (
                      <UserAvatar
                        name={owner.name}
                        email={owner.email}
                        className="size-6 rounded-full *:rounded-full *:text-[0.6rem]"
                      />
                    )}
                    {onOpenDeal ? (
                      <button
                        type="button"
                        className="min-w-0 flex-1 truncate text-left font-medium hover:underline"
                        onClick={() => onOpenDeal(d.id)}
                      >
                        {d.name}
                      </button>
                    ) : (
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {d.name}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {formatDate(d.closeDate, locale, {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                    <span className="w-24 text-right font-medium tabular-nums">
                      {money(d.amount)}
                    </span>
                    {onForecastChange && current !== "won" ? (
                      <NativeSelect
                        size="sm"
                        aria-label={fill(labels.setCategory, { name: d.name })}
                        value={current}
                        onChange={(e) =>
                          onForecastChange(
                            d.id,
                            e.target.value as ForecastCategory
                          )
                        }
                      >
                        {(
                          ["commit", "best", "pipeline", "omitted"] as const
                        ).map((c) => (
                          <NativeSelectOption key={c} value={c}>
                            {labels.categories[c]}
                          </NativeSelectOption>
                        ))}
                      </NativeSelect>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}

function Metric({
  label,
  value,
  hint,
  color,
  pressed,
  onClick,
}: {
  label: string
  value: string
  hint?: string
  color?: string
  pressed?: boolean
  onClick?: () => void
}) {
  const body = (
    <>
      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {color && (
          <span
            aria-hidden
            className="size-2 rounded-full"
            style={{ background: color }}
          />
        )}
        {label}
      </dt>
      <dd className="text-lg font-semibold tabular-nums">{value}</dd>
      {hint && <dd className="text-xs text-muted-foreground">{hint}</dd>}
    </>
  )
  if (!onClick) return <dl>{body}</dl>
  return (
    <div>
      <button
        type="button"
        aria-pressed={pressed}
        onClick={onClick}
        className={cn(
          "-m-1.5 w-[calc(100%+0.75rem)] rounded-lg p-1.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
          pressed && "bg-muted"
        )}
      >
        <dl>{body}</dl>
      </button>
    </div>
  )
}
