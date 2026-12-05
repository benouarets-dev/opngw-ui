"use client"

import * as React from "react"
import {
  ShieldAlertIcon,
  ShieldCheckIcon,
  ShieldIcon,
  ShieldXIcon,
} from "lucide-react"

import { countryName, flagEmoji } from "@/components/opngw/analytics-format"
import { fillLabel } from "@/components/opngw/security-format"
import { StatCard, type StatTrend } from "@/components/opngw/stat-card"
import { ToneBadge } from "@/components/opngw/security-badges"
import type { Tone } from "@/components/opngw/status-badge"
import {
  TimeSeriesCard,
  type TimeSeriesRow,
} from "@/components/opngw/time-series-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/** The numbers of the overview. `…Previous` values give the trend against the period before. */
export interface SecurityOverviewMetrics {
  alerts: number
  alertsPrevious?: number
  /** Alerts per bucket for the sparkline, oldest first. */
  alertPoints?: number[]
  /** Active decisions. */
  decisions: number
  decisionsPrevious?: number
  /** Of them bans. */
  bans?: number
  /** Requests blocked by decisions, the WAF and rate limits. */
  blocked: number
  blockedPrevious?: number
  blockedPoints?: number[]
  topScenario?: { name: string; count: number }
  /** Distinct attacking countries and networks. */
  countries: number
  networks: number
  topCountry?: string
  topAs?: { number: number; name: string }
}

/** A series of the timeline: `key` is the scenario name used in the timeline rows. */
export interface SecurityTimelineSeries {
  key: string
  label: string
  /** A CSS colour; defaults to var(--chart-1) … var(--chart-5) in order. */
  color?: string
}

/** The texts of the overview. */
export interface SecurityOverviewLabels {
  alerts: string
  decisions: string
  decisionsHint: string
  blocked: string
  topScenario: string
  topScenarioHint: string
  attackers: string
  attackersValue: string
  attackersHint: string
  vsPrevious: string
  timeline: string
  timelineDescription: string
  threat: string
  threatDescription: string
  levels: Record<ThreatLevel, string>
  gauge: string
  none: string
}

export const SECURITY_OVERVIEW_LABELS: SecurityOverviewLabels = {
  alerts: "Alerts",
  decisions: "Active decisions",
  decisionsHint: "{bans} bans",
  blocked: "Blocked requests",
  topScenario: "Top scenario",
  topScenarioHint: "{count} alerts",
  attackers: "Attacking countries / networks",
  attackersValue: "{countries} / {networks}",
  attackersHint: "Most from {country}, {as}",
  vsPrevious: "vs. previous period",
  timeline: "Attack timeline",
  timelineDescription: "Alerts per day by scenario",
  threat: "Threat level",
  threatDescription: "Weighted open alerts of the last 24 hours",
  levels: {
    low: "Low",
    guarded: "Guarded",
    elevated: "Elevated",
    high: "High",
    severe: "Severe",
  },
  gauge: "Threat level {score} of 100: {level}",
  none: "—",
}

/** The five threat levels of the gauge. */
export type ThreatLevel = "low" | "guarded" | "elevated" | "high" | "severe"

/** The level of a 0–100 threat score. */
export function threatLevel(score: number): ThreatLevel {
  if (score < 20) return "low"
  if (score < 40) return "guarded"
  if (score < 60) return "elevated"
  if (score < 80) return "high"
  return "severe"
}

const LEVEL_TONE: Record<ThreatLevel, Tone> = {
  low: "success",
  guarded: "info",
  elevated: "warning",
  high: "danger",
  severe: "danger",
}

const LEVEL_ICON = {
  low: ShieldCheckIcon,
  guarded: ShieldIcon,
  elevated: ShieldAlertIcon,
  high: ShieldAlertIcon,
  severe: ShieldXIcon,
} satisfies Record<ThreatLevel, React.ElementType>

const TONE_COLOR: Record<Tone, string> = {
  success: "var(--success)",
  info: "var(--info)",
  warning: "var(--warning)",
  danger: "var(--destructive)",
  neutral: "var(--muted-foreground)",
}

/**
 * A half-circle gauge of a 0–100 threat score in five bands, with the level as an icon and a
 * label (never colour alone). Plain SVG; screen readers get one image with the score and level.
 */
export function ThreatGauge({
  score,
  labels: custom,
  className,
}: {
  /** 0–100. */
  score: number
  labels?: Partial<Pick<SecurityOverviewLabels, "levels" | "gauge">>
  className?: string
}) {
  const labels = {
    levels: { ...SECURITY_OVERVIEW_LABELS.levels, ...custom?.levels },
    gauge: custom?.gauge ?? SECURITY_OVERVIEW_LABELS.gauge,
  }
  const value = Math.max(0, Math.min(100, score))
  const level = threatLevel(value)
  const tone = LEVEL_TONE[level]
  const Icon = LEVEL_ICON[level]
  const r = 80
  const point = (v: number) => {
    const a = Math.PI * (1 - v / 100)
    return [100 + r * Math.cos(a), 100 - r * Math.sin(a)] as const
  }
  const arc = (from: number, to: number) => {
    const [x1, y1] = point(from)
    const [x2, y2] = point(to)
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`
  }
  const [nx, ny] = point(value)
  return (
    <div
      data-slot="threat-gauge"
      className={cn("flex flex-col items-center gap-1", className)}
    >
      <svg
        viewBox="0 0 200 112"
        role="img"
        aria-label={fillLabel(labels.gauge, {
          score: Math.round(value),
          level: labels.levels[level],
        })}
        className="h-auto w-full max-w-60"
      >
        <path
          d={arc(0, 100)}
          fill="none"
          stroke="var(--muted)"
          strokeWidth={14}
          strokeLinecap="round"
        />
        {value > 0 && (
          <path
            d={arc(0, Math.max(value, 0.5))}
            fill="none"
            stroke={TONE_COLOR[tone]}
            strokeWidth={14}
            strokeLinecap="round"
          />
        )}
        {[20, 40, 60, 80].map((t) => {
          const [x, y] = point(t)
          return (
            <circle key={t} cx={x} cy={y} r={1.5} fill="var(--background)" />
          )
        })}
        <line
          x1={100}
          y1={100}
          x2={nx}
          y2={ny}
          stroke="var(--foreground)"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <circle cx={100} cy={100} r={5} fill="var(--foreground)" />
      </svg>
      <div className="-mt-2 text-3xl font-semibold tabular-nums">
        {Math.round(value)}
      </div>
      <ToneBadge tone={tone} icon={Icon}>
        {labels.levels[level]}
      </ToneBadge>
    </div>
  )
}

function trendOf(
  value: number,
  previous: number | undefined,
  locale: string
): StatTrend | undefined {
  if (previous === undefined || previous === 0) return undefined
  const change = (value - previous) / previous
  const pct = new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(Math.abs(change))
  return {
    value: pct,
    direction: Math.abs(change) < 0.005 ? "flat" : change > 0 ? "up" : "down",
    goodDirection: "down",
  }
}

/**
 * The security overview, like the CrowdSec console's home: KPI tiles (alerts, active decisions
 * and bans, blocked requests, the top scenario, attacking countries and networks), an attack
 * timeline stacked by scenario and a threat level gauge. Everything comes in as props; `action`
 * takes a time range picker or similar. `loading` shows skeletons in the tiles and the timeline;
 * past five scenarios the timeline folds the rest into "Other".
 */
export function SecurityOverview({
  metrics,
  timeline,
  series,
  threat,
  formatX,
  action,
  locale = "en-US",
  loading = false,
  labels: custom,
  className,
}: {
  metrics: SecurityOverviewMetrics
  /** Rows with an `at` key (epoch ms) and one count per series key. */
  timeline: TimeSeriesRow[]
  /** The stacked scenarios, top first; the timeline's colours follow var(--chart-N). */
  series: SecurityTimelineSeries[]
  /** 0–100 for the gauge. */
  threat: number
  /** Formats the x axis; defaults to a short date in `locale`. */
  formatX?: (at: number) => string
  /** Next to the timeline title, e.g. a time range picker. */
  action?: React.ReactNode
  locale?: string
  /** Show skeletons while the figures load. */
  loading?: boolean
  labels?: Partial<SecurityOverviewLabels>
  className?: string
}) {
  const labels = { ...SECURITY_OVERVIEW_LABELS, ...custom }
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const compact = new Intl.NumberFormat(locale ?? "en-US", {
    notation: "compact",
  })
  const day = new Intl.DateTimeFormat(locale ?? "en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
  // Scenario names contain "/", which a CSS variable cannot: chart keys are s0, s1, …
  const keyed = series.map((s, i) => ({ ...s, chart: `s${i}` }))
  const rows = timeline.map((row) => {
    const out: TimeSeriesRow = { at: row.at }
    for (const s of keyed) out[s.chart] = row[s.key] ?? 0
    return out
  })
  const m = metrics
  const asLabel = m.topAs ? `AS${m.topAs.number} ${m.topAs.name}` : labels.none

  return (
    <div
      data-slot="security-overview"
      className={cn("@container flex flex-col gap-4", className)}
    >
      <div className="grid gap-4 @lg:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-5">
        <StatCard
          locale={locale}
          loading={loading}
          label={labels.alerts}
          value={number.format(m.alerts)}
          trend={trendOf(m.alerts, m.alertsPrevious, locale)}
          hint={m.alertsPrevious !== undefined ? labels.vsPrevious : undefined}
          points={m.alertPoints}
          tone="warning"
        />
        <StatCard
          locale={locale}
          loading={loading}
          label={labels.decisions}
          value={number.format(m.decisions)}
          trend={trendOf(m.decisions, m.decisionsPrevious, locale)}
          hint={
            m.bans !== undefined
              ? fillLabel(labels.decisionsHint, { bans: number.format(m.bans) })
              : undefined
          }
        />
        <StatCard
          locale={locale}
          loading={loading}
          label={labels.blocked}
          value={compact.format(m.blocked)}
          trend={trendOf(m.blocked, m.blockedPrevious, locale)}
          hint={m.blockedPrevious !== undefined ? labels.vsPrevious : undefined}
          points={m.blockedPoints}
          tone="danger"
          format={(v) => number.format(v)}
        />
        <StatCard
          locale={locale}
          loading={loading}
          label={labels.topScenario}
          value={
            <span
              className="block truncate font-mono text-base"
              title={m.topScenario?.name}
            >
              {m.topScenario?.name.split("/").pop() ?? labels.none}
            </span>
          }
          hint={
            m.topScenario
              ? fillLabel(labels.topScenarioHint, {
                  count: number.format(m.topScenario.count),
                })
              : undefined
          }
        />
        <StatCard
          locale={locale}
          loading={loading}
          label={labels.attackers}
          value={fillLabel(labels.attackersValue, {
            countries: number.format(m.countries),
            networks: number.format(m.networks),
          })}
          hint={
            m.topCountry ? (
              <span className="truncate">
                {fillLabel(labels.attackersHint, {
                  country: `${flagEmoji(m.topCountry)} ${countryName(m.topCountry, locale)}`,
                  as: asLabel,
                })}
              </span>
            ) : undefined
          }
        />
      </div>
      <div className="grid gap-4 @3xl:grid-cols-[1fr_18rem]">
        <TimeSeriesCard
          title={labels.timeline}
          description={labels.timelineDescription}
          action={action}
          data={rows}
          series={keyed.map((s) => ({
            key: s.chart,
            label: s.label,
            color: s.color,
          }))}
          stacked
          kind="bar"
          locale={locale}
          loading={loading}
          formatX={(at) =>
            formatX ? formatX(Number(at)) : day.format(Number(at))
          }
        />
        <Card>
          <CardHeader>
            <CardTitle>{labels.threat}</CardTitle>
            <p className="text-sm text-muted-foreground">
              {labels.threatDescription}
            </p>
          </CardHeader>
          <CardContent className="flex flex-1 items-center justify-center">
            <ThreatGauge score={threat} labels={labels} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
