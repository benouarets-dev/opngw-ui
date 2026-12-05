import {
  CircleAlertIcon,
  CircleCheckIcon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"

import {
  AgentAvatar,
  type AgentRef,
  formatCost,
} from "@/components/opngw/agent-avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** One budget: the company, an agent, a project or a goal; amounts in `currency` units. */
export interface BudgetScope {
  id: string
  /** "Company", "Pixel", "Meal planner v2". */
  label: string
  /** Shows the agent's avatar in front of the label. */
  agent?: AgentRef
  /** "Agent", "Project", shown after the label. */
  kind?: string
  spend: number
  budget: number
  /** The projected spend at the end of the period; drawn as a tick on the bar. */
  forecast?: number
  /** At the limit the agent stops instead of only warning. */
  hardStop?: boolean
  /** The scope's page, e.g. to raise the budget. */
  href?: string
}

/** The texts of the budget meter. */
export interface BudgetMeterLabels {
  title: string
  /** `{spend}`, `{budget}`. */
  of: string
  /** `{amount}`. */
  forecast: string
  onTrack: string
  nearLimit: string
  overForecast: string
  over: string
  stopped: string
  hardStop: string
  empty: string
  loading: string
}

export const BUDGET_METER_LABELS: BudgetMeterLabels = {
  title: "Budgets",
  of: "{spend} of {budget}",
  forecast: "Forecast {amount}",
  onTrack: "On track",
  nearLimit: "Near limit",
  overForecast: "Forecast over budget",
  over: "Over budget",
  stopped: "Stopped at limit",
  hardStop: "Hard stop",
  empty: "No budgets set.",
  loading: "Loading budgets",
}

type State = "ok" | "near" | "forecast" | "over" | "stopped"

const STATE = {
  ok: { icon: CircleCheckIcon, text: "text-success", bar: "bg-primary" },
  near: { icon: TriangleAlertIcon, text: "text-warning", bar: "bg-warning" },
  forecast: {
    icon: TriangleAlertIcon,
    text: "text-warning",
    bar: "bg-primary",
  },
  over: {
    icon: CircleAlertIcon,
    text: "text-destructive",
    bar: "bg-destructive",
  },
  stopped: {
    icon: OctagonXIcon,
    text: "text-destructive",
    bar: "bg-destructive",
  },
} as const

function stateOf(scope: BudgetScope, warnAt: number): State {
  const share = scope.spend / scope.budget
  if (share >= 1) return scope.hardStop ? "stopped" : "over"
  if (share >= warnAt) return "near"
  if (scope.forecast !== undefined && scope.forecast > scope.budget)
    return "forecast"
  return "ok"
}

/**
 * Spend against limits for the company, agents, projects or goals: a bar per budget with the
 * state as icon and words (on track, near limit, forecast over, over, stopped at a hard stop),
 * the amount and an optional forecast tick. The first row can be the company total; `period`
 * names the budget period. Works on the server.
 */
export function BudgetMeter({
  scopes,
  title,
  period,
  action,
  currency = "USD",
  warnAt = 0.8,
  loading = false,
  locale,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  /** The budgets, in order. */
  scopes: BudgetScope[]
  /** The heading; defaults to `labels.title`. */
  title?: React.ReactNode
  /** Under the heading, e.g. "December 2026". */
  period?: React.ReactNode
  /** On the right of the heading. */
  action?: React.ReactNode
  /** ISO 4217 code of all amounts. */
  currency?: string
  /** The share of the budget from which a bar turns amber (0–1). */
  warnAt?: number
  loading?: boolean
  /** For money; defaults to "en-US". */
  locale?: string
  labels?: Partial<BudgetMeterLabels>
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...BUDGET_METER_LABELS, ...custom }
  const money = (n: number) => formatCost(n, currency, locale)
  const words: Record<State, string> = {
    ok: labels.onTrack,
    near: labels.nearLimit,
    forecast: labels.overForecast,
    over: labels.over,
    stopped: labels.stopped,
  }
  return (
    <section
      data-slot="budget-meter"
      aria-busy={loading || undefined}
      className={cn(
        "@container flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground",
        className
      )}
    >
      <header className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="text-sm font-semibold">{title ?? labels.title}</h2>
          {period && <p className="text-xs text-muted-foreground">{period}</p>}
        </div>
        {action}
      </header>
      {loading ? (
        <ul aria-label={labels.loading} className="flex flex-col gap-4">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex flex-col gap-2">
              <div className="flex justify-between gap-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-20" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
            </li>
          ))}
        </ul>
      ) : scopes.length === 0 ? (
        <p className="py-2 text-sm text-muted-foreground">{labels.empty}</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {scopes.map((scope) => {
            const state = stateOf(scope, warnAt)
            const { icon: Icon, text, bar } = STATE[state]
            const share = scope.spend / scope.budget
            const max = Math.max(scope.budget, scope.forecast ?? 0, scope.spend)
            const name = scope.href ? (
              <LinkAs
                href={scope.href}
                className="truncate rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {scope.label}
              </LinkAs>
            ) : (
              <span className="truncate">{scope.label}</span>
            )
            return (
              <li
                key={scope.id}
                data-state={state}
                className="flex flex-col gap-1.5"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  <span className="flex min-w-0 flex-1 items-center gap-2 font-medium">
                    {scope.agent && (
                      <AgentAvatar agent={scope.agent} size="sm" />
                    )}
                    {name}
                    {scope.kind && (
                      <span className="shrink-0 text-xs font-normal text-muted-foreground">
                        {scope.kind}
                      </span>
                    )}
                  </span>
                  <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">
                    {labels.of
                      .replace("{spend}", money(scope.spend))
                      .replace("{budget}", money(scope.budget))}
                  </span>
                </div>
                <div
                  role="meter"
                  aria-label={scope.label}
                  aria-valuemin={0}
                  aria-valuemax={scope.budget}
                  aria-valuenow={Math.min(scope.spend, scope.budget)}
                  aria-valuetext={`${labels.of
                    .replace("{spend}", money(scope.spend))
                    .replace(
                      "{budget}",
                      money(scope.budget)
                    )}, ${words[state]}`}
                  className="relative h-2 rounded-full bg-muted"
                >
                  <div
                    className={cn("h-full rounded-full", bar)}
                    style={{
                      width: `${(Math.min(scope.spend, max) / max) * 100}%`,
                    }}
                  />
                  {max > scope.budget && (
                    <span
                      aria-hidden
                      className="absolute -top-0.5 -bottom-0.5 w-px bg-foreground/60"
                      style={{ left: `${(scope.budget / max) * 100}%` }}
                    />
                  )}
                  {scope.forecast !== undefined &&
                    scope.forecast > scope.spend && (
                      <span
                        aria-hidden
                        className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-foreground/70 bg-card"
                        style={{
                          left: `${(Math.min(scope.forecast, max) / max) * 100}%`,
                        }}
                      />
                    )}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
                  <span className={cn("inline-flex items-center gap-1", text)}>
                    <Icon aria-hidden className="size-3.5" />
                    {words[state]}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {new Intl.NumberFormat(locale ?? "en-US", {
                      style: "percent",
                    }).format(share)}
                  </span>
                  {scope.forecast !== undefined && (
                    <span className="text-muted-foreground tabular-nums">
                      {labels.forecast.replace(
                        "{amount}",
                        money(scope.forecast)
                      )}
                    </span>
                  )}
                  {scope.hardStop && state !== "stopped" && (
                    <span className="ml-auto text-muted-foreground">
                      {labels.hardStop}
                    </span>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
