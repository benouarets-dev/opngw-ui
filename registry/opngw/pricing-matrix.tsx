"use client"

import { CheckIcon, InfoIcon, MinusIcon } from "lucide-react"
import * as React from "react"

import type { Plan } from "@/components/opngw/plan-picker"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

/** One row of the comparison: a value per plan id (`true`/`false` draw a check or a dash). */
export interface PricingMatrixRow {
  /** Name of the feature. */
  label: string
  /** An explanation behind an info icon. */
  hint?: string
  /** The value per plan id. */
  values: Record<string, string | boolean>
}

/** A titled group of rows. */
export interface PricingMatrixGroup {
  /** Heading of the group. */
  group: string
  /** The rows of the group. */
  rows: PricingMatrixRow[]
}

/** The texts of the pricing matrix. */
export interface PricingMatrixLabels {
  /** Interval switch: monthly prices. */
  monthly: string
  /** Interval switch: yearly prices. */
  yearly: string
  /** Next to "Yearly", e.g. the discount. */
  yearlyHint: string
  /** Choose button, `{plan}`. */
  choose: string
  /** The disabled button of the current plan. */
  current: string
  /** Button of plans with a `contactHref`. */
  contact: string
  /** Screen-reader text of a check. */
  included: string
  /** Screen-reader text of a dash. */
  notIncluded: string
  /** Header of the feature column (screen readers). */
  feature: string
  /** Mobile plan switcher. */
  showPlan: string
  /** The "only differences" checkbox. */
  differencesOnly: string
  /** Accessible name of the interval switch. */
  interval?: string
}

export const PRICING_MATRIX_LABELS: PricingMatrixLabels = {
  monthly: "Monthly",
  yearly: "Yearly",
  yearlyHint: "2 months free",
  choose: "Choose {plan}",
  current: "Current plan",
  contact: "Contact sales",
  included: "Included",
  notIncluded: "Not included",
  feature: "Feature",
  showPlan: "Show plan",
  differencesOnly: "Only differences",
  interval: "Billing interval",
}

/**
 * A plan comparison matrix: the plans (the `Plan` type of `PlanPicker`) as columns with price and
 * a button, then grouped feature rows with checks, dashes or text and hints. The recommended plan
 * (`highlight`, or the one with a `badge`) is tinted; the current one is marked. Options: a monthly
 * / yearly switch, "only differences" to hide rows equal across plans, a sticky plan header, and
 * `variant="compact"` without prices for a settings page. On phones a plan switcher shows one
 * plan at a time next to the feature names.
 */
export function PricingMatrix({
  plans,
  groups,
  current,
  highlight,
  onChoose,
  interval: intervalProp,
  defaultInterval = "monthly",
  onIntervalChange,
  showInterval = true,
  showDifferencesToggle = false,
  stickyHeader = true,
  variant = "default",
  disabled = false,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  /** The plans as columns (the `Plan` type of `PlanPicker`). */
  plans: Plan[]
  /** The feature rows in titled groups. */
  groups: PricingMatrixGroup[]
  /** Id of the plan the team is on; its button is disabled. */
  current?: string
  /** The recommended plan; defaults to the first with a badge. */
  highlight?: string
  /** Called with the plan id and interval of a choose button. */
  onChoose?: (plan: string, interval: "monthly" | "yearly") => void
  /** The billing interval (controlled). */
  interval?: "monthly" | "yearly"
  /** The billing interval when uncontrolled. */
  defaultInterval?: "monthly" | "yearly"
  /** Called with the new interval. */
  onIntervalChange?: (interval: "monthly" | "yearly") => void
  /** Shows the monthly / yearly switch when a plan has a yearly price. */
  showInterval?: boolean
  /** Shows the "only differences" checkbox. */
  showDifferencesToggle?: boolean
  /** Keeps the plan row at the top while scrolling. */
  stickyHeader?: boolean
  /** `compact` drops prices, for a settings page. */
  variant?: "default" | "compact"
  /** Disables the choose buttons, e.g. for members who cannot change the plan. */
  disabled?: boolean
  /** The link component for contact links, e.g. Next's `Link`. */
  linkAs?: React.ElementType
  /** Texts; defaults to `PRICING_MATRIX_LABELS`. */
  labels?: Partial<PricingMatrixLabels>
  /** Classes for the root. */
  className?: string
}) {
  const labels = { ...PRICING_MATRIX_LABELS, ...custom }
  const [intervalState, setIntervalState] = React.useState(defaultInterval)
  const interval = intervalProp ?? intervalState
  const [diffOnly, setDiffOnly] = React.useState(false)
  const [mobilePlan, setMobilePlan] = React.useState(
    highlight ?? plans.find((p) => p.badge)?.id ?? plans[0]?.id
  )
  const hi = highlight ?? plans.find((p) => p.badge)?.id
  const compact = variant === "compact"
  const setInterval = (next: "monthly" | "yearly") => {
    setIntervalState(next)
    onIntervalChange?.(next)
  }
  const hasYearly = plans.some((p) => p.price.yearly)
  const cell = (v: string | boolean | undefined) =>
    v === true ? (
      <>
        <CheckIcon className="mx-auto size-4 text-primary" aria-hidden />
        <span className="sr-only">{labels.included}</span>
      </>
    ) : v === false || v === undefined ? (
      <>
        <MinusIcon
          className="mx-auto size-4 text-muted-foreground/50"
          aria-hidden
        />
        <span className="sr-only">{labels.notIncluded}</span>
      </>
    ) : (
      <span className="text-sm">{v}</span>
    )
  const visibleGroups = groups
    .map((g) => ({
      ...g,
      rows: diffOnly
        ? g.rows.filter(
            (r) =>
              new Set(plans.map((p) => String(r.values[p.id] ?? false))).size >
              1
          )
        : g.rows,
    }))
    .filter((g) => g.rows.length > 0)
  const colClass = (id: string) =>
    cn(id === hi && "bg-primary/[0.04]", id !== mobilePlan && "max-sm:hidden")
  return (
    <div
      data-slot="pricing-matrix"
      data-variant={variant}
      className={cn("flex flex-col gap-4", className)}
    >
      {(showInterval && hasYearly && !compact) || showDifferencesToggle ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {showInterval && hasYearly && !compact ? (
            <div
              role="radiogroup"
              aria-label={labels.interval}
              className="inline-flex rounded-lg border p-0.5 text-sm"
              onKeyDown={(event) => {
                // Arrow keys move between the two options, like native radios.
                if (
                  !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(
                    event.key
                  )
                )
                  return
                event.preventDefault()
                const next = interval === "monthly" ? "yearly" : "monthly"
                setInterval(next)
                event.currentTarget
                  .querySelector<HTMLElement>(`[data-value="${next}"]`)
                  ?.focus()
              }}
            >
              {(["monthly", "yearly"] as const).map((i) => (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  data-value={i}
                  aria-checked={interval === i}
                  tabIndex={interval === i ? 0 : -1}
                  onClick={() => setInterval(i)}
                  className={cn(
                    "rounded-md px-3 py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    interval === i
                      ? "bg-muted font-medium"
                      : "text-muted-foreground"
                  )}
                >
                  {labels[i]}
                  {i === "yearly" && (
                    <span className="ml-1.5 text-xs text-primary">
                      {labels.yearlyHint}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}
          {showDifferencesToggle && (
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                checked={diffOnly}
                onChange={(e) => setDiffOnly(e.target.checked)}
                className="size-4 rounded accent-[var(--primary)]"
              />
              {labels.differencesOnly}
            </label>
          )}
        </div>
      ) : null}
      <UnderlineTabs
        value={mobilePlan}
        onValueChange={setMobilePlan}
        className="sm:hidden"
      >
        <UnderlineTabsList aria-label={labels.showPlan}>
          {plans.map((p) => (
            <UnderlineTabsTrigger key={p.id} value={p.id}>
              {p.name}
            </UnderlineTabsTrigger>
          ))}
        </UnderlineTabsList>
      </UnderlineTabs>
      <div className="relative rounded-xl border max-sm:overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead
            className={cn(
              "bg-background",
              stickyHeader && "sticky top-0 z-10 shadow-[0_1px_0_var(--border)]"
            )}
          >
            <tr>
              <th scope="col" className="w-1/3 p-4 align-bottom font-medium">
                <span className="sr-only">{labels.feature}</span>
              </th>
              {plans.map((p) => {
                const isCurrent = p.id === current
                return (
                  <th
                    key={p.id}
                    scope="col"
                    className={cn(
                      "p-4 text-center align-top font-normal",
                      colClass(p.id)
                    )}
                  >
                    <div className="flex flex-col items-center gap-1">
                      <span className="flex items-center gap-1.5 font-semibold">
                        {p.name}
                        {p.badge && <Badge>{p.badge}</Badge>}
                      </span>
                      {!compact && (
                        <>
                          <span className="text-2xl font-semibold tracking-tight tabular-nums">
                            {interval === "yearly" && p.price.yearly
                              ? p.price.yearly
                              : p.price.monthly}
                          </span>
                          {p.unit && (
                            <span className="text-xs text-muted-foreground">
                              {p.unit}
                            </span>
                          )}
                        </>
                      )}
                      <div className="mt-2 w-full">
                        {isCurrent ? (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled
                            className="w-full"
                          >
                            <CheckIcon data-icon="inline-start" />
                            {labels.current}
                          </Button>
                        ) : p.contactHref ? (
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full"
                            nativeButton={false}
                            render={<LinkAs href={p.contactHref} />}
                          >
                            {labels.contact}
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant={p.id === hi ? "default" : "outline"}
                            className="w-full"
                            disabled={disabled}
                            onClick={() => onChoose?.(p.id, interval)}
                          >
                            {labels.choose.replace("{plan}", p.name)}
                          </Button>
                        )}
                      </div>
                    </div>
                  </th>
                )
              })}
            </tr>
          </thead>
          {visibleGroups.map((g) => (
            <tbody key={g.group}>
              <tr className="border-t bg-muted/50">
                <th
                  scope="colgroup"
                  colSpan={plans.length + 1}
                  className="px-4 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  {g.group}
                </th>
              </tr>
              {g.rows.map((r) => (
                <tr key={r.label} className="border-t">
                  <th scope="row" className="px-4 py-3 font-normal">
                    <span className="inline-flex items-center gap-1.5">
                      {r.label}
                      {r.hint && (
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <button
                                type="button"
                                aria-label={r.hint}
                                className="rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                              />
                            }
                          >
                            <InfoIcon className="size-3.5" aria-hidden />
                          </TooltipTrigger>
                          <TooltipContent>{r.hint}</TooltipContent>
                        </Tooltip>
                      )}
                    </span>
                  </th>
                  {plans.map((p) => (
                    <td
                      key={p.id}
                      className={cn(
                        "px-4 py-3 text-center tabular-nums",
                        colClass(p.id)
                      )}
                    >
                      {cell(r.values[p.id])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  )
}
