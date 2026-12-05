"use client"

import * as React from "react"

import {
  formatDate,
  formatMoney,
  formatNumber,
  type MoneyFormat,
} from "@/components/opngw/commerce-format"
import { SegmentedControl } from "@/components/opngw/segmented-control"
import { StatCard } from "@/components/opngw/stat-card"
import { TimeSeriesCard } from "@/components/opngw/time-series-card"
import { WidgetFrame } from "@/components/opngw/widget-frame"
import { cn } from "@/lib/utils"

/** One day of shop analytics; money in cents. */
export interface ShopDay {
  /** `YYYY-MM-DD`. */
  date: string
  sessions: number
  /** Sessions that added to cart. */
  carts: number
  /** Sessions that reached checkout. */
  checkouts: number
  orders: number
  /** Gross sales in cents. */
  sales: number
  /** Sales per channel in cents, e.g. `{ "Online store": 120000, POS: 30000 }`. */
  channels?: Record<string, number>
}

/** A product's sales in a period; money in cents. */
export interface TopProduct {
  id: string
  name: string
  imageUrl?: string
  units: number
  sales: number
}

/** The texts of the shop analytics widgets. */
export interface ShopAnalyticsLabels {
  totalSales: string
  orders: string
  averageOrder: string
  conversion: string
  /** vs. previous `{days}` days. */
  vsPrevious: string
  salesOverTime: string
  funnel: string
  funnelDescription: string
  sessions: string
  addedToCart: string
  reachedCheckout: string
  purchased: string
  /** `{percent}` drop-off. */
  dropOff: string
  topProducts: string
  /** `{units}` sold. */
  unitsSold: string
  byChannel: string
  period: string
  /** Last `{days}` days. */
  lastDays: string
  noData: string
}

export const SHOP_ANALYTICS_LABELS: ShopAnalyticsLabels = {
  totalSales: "Total sales",
  orders: "Orders",
  averageOrder: "Average order value",
  conversion: "Conversion rate",
  vsPrevious: "vs. previous {days} days",
  salesOverTime: "Sales over time",
  funnel: "Conversion funnel",
  funnelDescription: "Sessions to purchases in the period",
  sessions: "Sessions",
  addedToCart: "Added to cart",
  reachedCheckout: "Reached checkout",
  purchased: "Purchased",
  dropOff: "{percent} drop-off",
  topProducts: "Top products",
  unitsSold: "{units} sold",
  byChannel: "Sales by channel",
  period: "Period",
  lastDays: "{days} days",
  noData: "No data in this period",
}

const sum = (days: ShopDay[], k: keyof Omit<ShopDay, "date" | "channels">) =>
  days.reduce((s, d) => s + (d[k] as number), 0)

/** Totals of a period: sales, orders, sessions, AOV and conversion rate (0–1). */
export function shopTotals(days: ShopDay[]) {
  const sales = sum(days, "sales")
  const orders = sum(days, "orders")
  const sessions = sum(days, "sessions")
  return {
    sales,
    orders,
    sessions,
    carts: sum(days, "carts"),
    checkouts: sum(days, "checkouts"),
    aov: orders ? Math.round(sales / orders) : 0,
    conversion: sessions ? orders / sessions : 0,
  }
}

function change(now: number, before: number) {
  if (!before) return null
  return (now - before) / before
}

/**
 * The KPI row of a shop: total sales, orders, average order value and conversion rate, each
 * with its sparkline and the change against the previous period (`previous`, same length).
 */
export function ShopKpis({
  days,
  previous = [],
  locale = "en-US",
  currency = "EUR",
  labels: custom,
  className,
}: MoneyFormat & {
  days: ShopDay[]
  previous?: ShopDay[]
  labels?: Partial<ShopAnalyticsLabels>
  className?: string
}) {
  const labels = { ...SHOP_ANALYTICS_LABELS, ...custom }
  const now = shopTotals(days)
  const before = shopTotals(previous)
  const pct = (n: number, digits = 1) =>
    formatNumber(n, locale, { style: "percent", maximumFractionDigits: digits })
  const trend = (a: number, b: number) => {
    const c = change(a, b)
    return c === null
      ? undefined
      : {
          value: pct(Math.abs(c)),
          direction:
            c > 0.001
              ? ("up" as const)
              : c < -0.001
                ? ("down" as const)
                : ("flat" as const),
        }
  }
  const hint = labels.vsPrevious.replace("{days}", String(days.length))
  const money = { locale, currency }
  return (
    <div
      data-slot="shop-kpis"
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4",
        className
      )}
    >
      <StatCard
        label={labels.totalSales}
        value={formatMoney(now.sales, money, { compact: true })}
        trend={trend(now.sales, before.sales)}
        hint={previous.length ? hint : undefined}
        points={days.map((d) => d.sales / 100)}
      />
      <StatCard
        label={labels.orders}
        value={formatNumber(now.orders, locale)}
        trend={trend(now.orders, before.orders)}
        hint={previous.length ? hint : undefined}
        points={days.map((d) => d.orders)}
      />
      <StatCard
        label={labels.averageOrder}
        value={formatMoney(now.aov, money)}
        trend={trend(now.aov, before.aov)}
        hint={previous.length ? hint : undefined}
        points={days.map((d) => (d.orders ? d.sales / d.orders / 100 : 0))}
      />
      <StatCard
        label={labels.conversion}
        value={pct(now.conversion, 2)}
        trend={trend(now.conversion, before.conversion)}
        hint={previous.length ? hint : undefined}
        points={days.map((d) => (d.sessions ? d.orders / d.sessions : 0))}
      />
    </div>
  )
}

/**
 * The conversion funnel of a shop: sessions, added to cart, reached checkout and purchased as
 * horizontal bars with the share of sessions and the drop-off between steps.
 */
export function ConversionFunnel({
  days,
  locale = "en-US",
  labels: custom,
  className,
}: {
  days: ShopDay[]
  locale?: string
  labels?: Partial<ShopAnalyticsLabels>
  className?: string
}) {
  const labels = { ...SHOP_ANALYTICS_LABELS, ...custom }
  const t = shopTotals(days)
  const steps = [
    [labels.sessions, t.sessions],
    [labels.addedToCart, t.carts],
    [labels.reachedCheckout, t.checkouts],
    [labels.purchased, t.orders],
  ] as const
  const pct = (n: number) =>
    formatNumber(n, locale, { style: "percent", maximumFractionDigits: 1 })
  return (
    <WidgetFrame
      title={labels.funnel}
      description={labels.funnelDescription}
      state={t.sessions ? "ready" : "empty"}
      className={className}
    >
      <ol className="flex flex-col gap-3">
        {steps.map(([label, value], i) => {
          const share = t.sessions ? value / t.sessions : 0
          const prev = i > 0 ? steps[i - 1]![1] : 0
          return (
            <li key={label} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span>{label}</span>
                <span className="tabular-nums">
                  <span className="font-medium">
                    {formatNumber(value, locale)}
                  </span>{" "}
                  <span className="text-muted-foreground">{pct(share)}</span>
                </span>
              </div>
              <div className="h-6 overflow-hidden rounded-md bg-muted">
                <div
                  className="h-full rounded-md"
                  style={{
                    width: `${Math.max(1, share * 100)}%`,
                    background: `var(--chart-${i + 1})`,
                  }}
                />
              </div>
              {i > 0 && prev > 0 && (
                <span className="text-xs text-muted-foreground">
                  {labels.dropOff.replace("{percent}", pct(1 - value / prev))}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </WidgetFrame>
  )
}

/** The best-selling products of a period with a bar of their share of the top seller. */
export function TopProducts({
  products,
  limit = 5,
  locale = "en-US",
  currency = "EUR",
  labels: custom,
  className,
}: MoneyFormat & {
  products: TopProduct[]
  limit?: number
  labels?: Partial<ShopAnalyticsLabels>
  className?: string
}) {
  const labels = { ...SHOP_ANALYTICS_LABELS, ...custom }
  const top = [...products].sort((a, b) => b.sales - a.sales).slice(0, limit)
  const max = top[0]?.sales ?? 1
  return (
    <WidgetFrame
      title={labels.topProducts}
      state={top.length ? "ready" : "empty"}
      className={className}
    >
      <ol className="flex flex-col gap-3">
        {top.map((p) => (
          <li key={p.id} className="flex items-center gap-3">
            <div className="size-9 shrink-0 overflow-hidden rounded-md border bg-muted">
              {p.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.imageUrl}
                  alt=""
                  className="size-full object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-2 text-sm">
                <span className="truncate font-medium">{p.name}</span>
                <span className="tabular-nums">
                  {formatMoney(
                    p.sales,
                    { locale, currency },
                    { compact: true }
                  )}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-(--chart-1)"
                    style={{ width: `${(p.sales / max) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {labels.unitsSold.replace(
                    "{units}",
                    formatNumber(p.units, locale)
                  )}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </WidgetFrame>
  )
}

/** Sales per channel in a period as a stacked bar and a list with shares. */
export function SalesByChannel({
  days,
  locale = "en-US",
  currency = "EUR",
  labels: custom,
  className,
}: MoneyFormat & {
  days: ShopDay[]
  labels?: Partial<ShopAnalyticsLabels>
  className?: string
}) {
  const labels = { ...SHOP_ANALYTICS_LABELS, ...custom }
  const totals = new Map<string, number>()
  for (const d of days)
    for (const [k, v] of Object.entries(d.channels ?? {}))
      totals.set(k, (totals.get(k) ?? 0) + v)
  const rows = [...totals.entries()].sort((a, b) => b[1] - a[1])
  const all = rows.reduce((s, [, v]) => s + v, 0)
  return (
    <WidgetFrame
      title={labels.byChannel}
      state={all ? "ready" : "empty"}
      className={className}
    >
      <div
        className="flex h-3 overflow-hidden rounded-full"
        role="img"
        aria-label={labels.byChannel}
      >
        {rows.map(([k, v], i) => (
          <div
            key={k}
            style={{
              width: `${(v / all) * 100}%`,
              background: `var(--chart-${(i % 5) + 1})`,
            }}
          />
        ))}
      </div>
      <ul className="mt-4 flex flex-col gap-2 text-sm">
        {rows.map(([k, v], i) => (
          <li key={k} className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-2.5 rounded-sm"
              style={{ background: `var(--chart-${(i % 5) + 1})` }}
            />
            <span className="flex-1">{k}</span>
            <span className="tabular-nums">
              {formatMoney(v, { locale, currency }, { compact: true })}
            </span>
            <span className="w-12 text-right text-muted-foreground tabular-nums">
              {formatNumber(v / all, locale, { style: "percent" })}
            </span>
          </li>
        ))}
      </ul>
    </WidgetFrame>
  )
}

/**
 * A shop's analytics page: a period switch (7, 30, 90 days of `days`), the KPI row against the
 * previous period, sales over time stacked by channel, the conversion funnel, top products and
 * sales by channel. Every widget is also exported on its own. `days` is oldest first and should
 * hold twice the longest period for the comparison.
 */
export function ShopAnalytics({
  days,
  topProducts = [],
  periods = [7, 30, 90],
  defaultPeriod = 30,
  locale = "en-US",
  currency = "EUR",
  labels: custom,
  className,
}: MoneyFormat & {
  days: ShopDay[]
  topProducts?: TopProduct[]
  periods?: number[]
  defaultPeriod?: number
  labels?: Partial<ShopAnalyticsLabels>
  className?: string
}) {
  const labels = { ...SHOP_ANALYTICS_LABELS, ...custom }
  const [period, setPeriod] = React.useState(defaultPeriod)
  const current = days.slice(-period)
  const previous = days.slice(-2 * period, -period)
  const channels = [
    ...new Set(current.flatMap((d) => Object.keys(d.channels ?? {}))),
  ]
  const money = { locale, currency }
  const scale = Math.max(1, Math.round(period / 30))
  return (
    <div
      data-slot="shop-analytics"
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex justify-end">
        <SegmentedControl
          aria-label={labels.period}
          segments={periods.map((p) => ({
            value: String(p),
            label: labels.lastDays.replace("{days}", String(p)),
          }))}
          value={[String(period)]}
          onValueChange={(v) => v[0] && setPeriod(Number(v[0]))}
        />
      </div>
      <ShopKpis days={current} previous={previous} {...money} labels={labels} />
      <TimeSeriesCard
        title={labels.salesOverTime}
        data={current
          .filter((_, i) => i % scale === 0)
          .map((d) => ({
            at: formatDate(d.date, locale, { month: "short", day: "numeric" }),
            ...Object.fromEntries(
              channels.map((c, i) => [
                `channel${i}`,
                Math.round((d.channels?.[c] ?? 0) / 100),
              ])
            ),
          }))}
        series={channels.map((c, i) => ({ key: `channel${i}`, label: c }))}
        kind={period > 30 ? "area" : "bar"}
        emptyLabel={labels.noData}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <ConversionFunnel days={current} locale={locale} labels={labels} />
        <TopProducts products={topProducts} {...money} labels={labels} />
        <SalesByChannel days={current} {...money} labels={labels} />
      </div>
    </div>
  )
}
