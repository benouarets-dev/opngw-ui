"use client"

import * as React from "react"

import {
  AgentAvatar,
  type AgentRef,
  formatCost,
} from "@/components/opngw/agent-avatar"
import {
  CHART_CARD_LABELS,
  ChartCard,
  type ChartCardLabels,
  ChartLegend,
  type ChartTableData,
} from "@/components/opngw/chart-card"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { cn } from "@/lib/utils"

/** Spend of one agent on one model for one project, in `currency` units. */
export interface CostEntry {
  agent: string
  model: string
  project?: string
  cost: number
}

/** A model; the order of `models` fixes each model's chart colour. */
export interface CostModel {
  id: string
  label: string
}

/** A project spend can be grouped by. */
export interface CostProject {
  id: string
  label: string
}

export type CostDimension = "agent" | "model" | "project"

/** The texts of the cost breakdown. */
export interface CostBreakdownLabels {
  title: string
  /** Accessible name of the dimension tabs. */
  groupBy: string
  byAgent: string
  byModel: string
  byProject: string
  total: string
  budget: string
  /** The chart's accessible summary: `{dimension}`, `{total}`, `{top}`, `{topCost}`. */
  summary: string
  /** Tooltip of the budget tick: `{amount}`. */
  limit: string
  /** Rows without a project. */
  noProject: string
  chart?: Partial<ChartCardLabels>
}

export const COST_BREAKDOWN_LABELS: CostBreakdownLabels = {
  title: "Spend",
  groupBy: "Group spend by",
  byAgent: "Agents",
  byModel: "Models",
  byProject: "Projects",
  total: "Total",
  budget: "Budget",
  summary:
    "Spend by {dimension}, {total} in total; the largest is {top} with {topCost}.",
  limit: "Budget {amount}",
  noProject: "No project",
  chart: undefined,
}

const COLORS = [1, 2, 3, 4, 5].map((n) => `var(--chart-${n})`)

/** A round upper bound for the axis. */
function niceMax(value: number): number {
  if (value <= 0) return 1
  const power = 10 ** Math.floor(Math.log10(value))
  for (const step of [1, 2, 2.5, 5, 10]) {
    if (step * power >= value) return step * power
  }
  return 10 * power
}

/**
 * Where the money goes: spend grouped by agent, model or project as horizontal bars on one
 * axis, stacked by model in fixed chart colours (`--chart-1` … in the order of `models`), with
 * a tick at each group's budget. Tabs switch the grouping; the table view lists the same
 * numbers per model with the total and the budget.
 */
export function CostBreakdown({
  entries,
  agents,
  models,
  projects = [],
  limits = {},
  dimension: dimensionProp,
  defaultDimension = "agent",
  onDimensionChange,
  dimensions = ["agent", "model", "project"],
  currency = "USD",
  period,
  action,
  locale,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  entries: CostEntry[]
  /** Names, avatars and links of the agents in `entries`. */
  agents: AgentRef[]
  /** The models in colour order. */
  models: CostModel[]
  projects?: CostProject[]
  /** Budgets by agent or project id; drawn as ticks. */
  limits?: Record<string, number>
  dimension?: CostDimension
  defaultDimension?: CostDimension
  onDimensionChange?: (dimension: CostDimension) => void
  /** The groupings offered as tabs; one hides the tabs. */
  dimensions?: CostDimension[]
  /** ISO 4217 code of all amounts. */
  currency?: string
  /** Under the title, e.g. "December 1–5". */
  period?: React.ReactNode
  /** In the header next to the table toggle. */
  action?: React.ReactNode
  /** For money; defaults to "en-US". */
  locale?: string
  labels?: Partial<CostBreakdownLabels>
  /** A framework link for agent names (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...COST_BREAKDOWN_LABELS, ...custom }
  const chartLabels = { ...CHART_CARD_LABELS, ...labels.chart }
  const [inner, setInner] = React.useState(defaultDimension)
  const dimension = dimensionProp ?? inner
  const money = (n: number) => formatCost(n, currency, locale)
  const color = (model: string) =>
    COLORS[
      Math.max(
        0,
        models.findIndex((m) => m.id === model)
      ) % COLORS.length
    ]!

  const keyOf = (e: CostEntry) =>
    dimension === "agent"
      ? e.agent
      : dimension === "model"
        ? e.model
        : (e.project ?? "")
  const groups = new Map<string, Map<string, number>>()
  for (const e of entries) {
    const key = keyOf(e)
    const row = groups.get(key) ?? new Map<string, number>()
    row.set(e.model, (row.get(e.model) ?? 0) + e.cost)
    groups.set(key, row)
  }
  const rows = [...groups.entries()]
    .map(([id, byModel]) => ({
      id,
      byModel,
      total: [...byModel.values()].reduce((a, b) => a + b, 0),
      limit: dimension === "model" ? undefined : limits[id],
    }))
    .sort((a, b) => b.total - a.total)
  const label = (id: string) =>
    dimension === "agent"
      ? (agents.find((a) => a.id === id)?.name ?? id)
      : dimension === "model"
        ? (models.find((m) => m.id === id)?.label ?? id)
        : id
          ? (projects.find((p) => p.id === id)?.label ?? id)
          : labels.noProject
  const max = niceMax(
    Math.max(0, ...rows.map((r) => Math.max(r.total, r.limit ?? 0)))
  )
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max)
  const total = rows.reduce((a, r) => a + r.total, 0)
  const dimensionWord = {
    agent: labels.byAgent,
    model: labels.byModel,
    project: labels.byProject,
  }
  const usedModels = models.filter((m) => entries.some((e) => e.model === m.id))

  const table: ChartTableData = {
    columns: [
      { key: "name", label: dimensionWord[dimension] },
      ...(dimension === "model"
        ? []
        : usedModels.map((m) => ({
            key: m.id,
            label: m.label,
            numeric: true,
            format: (v: unknown) => money(Number(v ?? 0)),
          }))),
      {
        key: "total",
        label: labels.total,
        numeric: true,
        format: (v: unknown) => money(Number(v)),
      },
      ...(dimension === "model"
        ? []
        : [
            {
              key: "limit",
              label: labels.budget,
              numeric: true,
              format: (v: unknown) =>
                v === undefined ? "–" : money(Number(v)),
            },
          ]),
    ],
    rows: rows.map((r) => ({
      name: label(r.id),
      ...Object.fromEntries(r.byModel),
      total: r.total,
      limit: r.limit,
    })),
  }

  const top = rows[0]
  const summary = labels.summary
    .replace("{dimension}", dimensionWord[dimension].toLowerCase())
    .replace("{total}", money(total))
    .replace("{top}", top ? label(top.id) : "–")
    .replace("{topCost}", top ? money(top.total) : "–")

  const setDimension = (next: CostDimension) => {
    setInner(next)
    onDimensionChange?.(next)
  }

  return (
    <ChartCard
      title={labels.title}
      description={period}
      action={action}
      summary={summary}
      table={table}
      empty={rows.length === 0}
      labels={chartLabels}
      className={cn("@container min-w-0", className)}
      legend={
        <div className="flex flex-col gap-3">
          {dimensions.length > 1 && (
            <UnderlineTabs
              value={dimension}
              onValueChange={(v) => setDimension(v as CostDimension)}
            >
              <UnderlineTabsList aria-label={labels.groupBy}>
                {dimensions.map((d) => (
                  <UnderlineTabsTrigger key={d} value={d}>
                    {dimensionWord[d]}
                  </UnderlineTabsTrigger>
                ))}
              </UnderlineTabsList>
            </UnderlineTabs>
          )}
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <ChartLegend
              labels={chartLabels}
              items={usedModels.map((m) => ({
                key: m.id,
                label: m.label,
                color: color(m.id),
              }))}
            />
            <span className="text-sm tabular-nums">
              <span className="text-muted-foreground">{labels.total} </span>
              <span className="font-medium">{money(total)}</span>
            </span>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-2 text-sm">
        <div
          aria-hidden
          className="grid grid-cols-1 gap-x-3 @md:grid-cols-[9rem_minmax(0,1fr)_5.5rem]"
        >
          <span className="hidden @md:block" />
          <div className="relative h-4 text-[11px] text-muted-foreground tabular-nums">
            {ticks.map((t, i) => (
              <span
                key={i}
                className={cn(
                  "absolute top-0",
                  i === 0
                    ? "left-0"
                    : i === ticks.length - 1
                      ? "right-0"
                      : "-translate-x-1/2",
                  i % 2 === 1 && "hidden @md:inline"
                )}
                style={
                  i > 0 && i < ticks.length - 1
                    ? { left: `${(t / max) * 100}%` }
                    : undefined
                }
              >
                {new Intl.NumberFormat(locale ?? "en-US", {
                  style: "currency",
                  currency,
                  notation: "compact",
                  maximumFractionDigits: 0,
                }).format(t)}
              </span>
            ))}
          </div>
          <span className="hidden @md:block" />
        </div>
        <ul className="flex flex-col gap-2.5">
          {rows.map((row) => {
            const agent =
              dimension === "agent"
                ? agents.find((a) => a.id === row.id)
                : undefined
            return (
              <li
                key={row.id || "none"}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 @md:grid-cols-[9rem_minmax(0,1fr)_5.5rem]"
              >
                <span className="flex min-w-0 items-center gap-2">
                  {agent && <AgentAvatar agent={agent} size="sm" />}
                  {agent?.href ? (
                    <LinkAs
                      href={agent.href}
                      className="truncate rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {label(row.id)}
                    </LinkAs>
                  ) : (
                    <span className="truncate">{label(row.id)}</span>
                  )}
                </span>
                <div className="relative order-last col-span-2 h-4 rounded-sm bg-[repeating-linear-gradient(to_right,var(--color-border)_0_1px,transparent_1px_25%)] @md:order-none @md:col-span-1">
                  <span className="absolute inset-0 flex overflow-hidden rounded-sm">
                    {usedModels.map((m) => {
                      const value = row.byModel.get(m.id) ?? 0
                      if (!value) return null
                      return (
                        <span
                          key={m.id}
                          title={`${m.label}: ${money(value)}`}
                          className="h-full shrink-0 border-r border-card last:border-r-0"
                          style={{
                            width: `${(value / max) * 100}%`,
                            background: color(m.id),
                          }}
                        />
                      )
                    })}
                  </span>
                  {row.limit !== undefined && (
                    <span
                      title={labels.limit.replace("{amount}", money(row.limit))}
                      className="absolute -inset-y-1 w-0.5 rounded-full bg-foreground"
                      style={{
                        left: `calc(${(row.limit / max) * 100}% - 1px)`,
                      }}
                    />
                  )}
                </div>
                <span className="text-right tabular-nums">
                  {money(row.total)}
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </ChartCard>
  )
}
