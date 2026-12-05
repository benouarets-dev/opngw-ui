"use client"

import { CheckIcon } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** A plan; prices come formatted per interval. */
export interface Plan {
  id: string
  name: string
  description?: string
  price: { monthly: string; yearly?: string }
  /** "per month", "per seat / month". */
  unit?: string
  features: string[]
  /** Highlighted as the recommended plan ("Popular"). */
  badge?: string
  /** "Contact sales" instead of choosing. */
  contactHref?: string
}

/** The texts of the plan picker. */
export interface PlanPickerLabels {
  monthly: string
  yearly: string
  yearlyHint: string
  choose: string
  current: string
  contact: string
}

export const PLAN_PICKER_LABELS: PlanPickerLabels = {
  monthly: "Monthly",
  yearly: "Yearly",
  yearlyHint: "2 months free",
  choose: "Choose {plan}",
  current: "Current plan",
  contact: "Contact sales",
}

/**
 * Plan cards for an upgrade page: a monthly/yearly switch, price, features with checks and a
 * button per plan; the current plan is marked and the recommended one highlighted. Choosing
 * calls `onChoose` with the plan and interval (e.g. to start a checkout Server Action).
 */
export function PlanPicker({
  plans,
  current,
  onChoose,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  plans: Plan[]
  current?: string
  onChoose?: (plan: string, interval: "monthly" | "yearly") => void
  labels?: Partial<PlanPickerLabels>
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...PLAN_PICKER_LABELS, ...custom }
  const [interval, setInterval] = React.useState<"monthly" | "yearly">(
    "monthly"
  )
  const yearly = plans.some((p) => p.price.yearly)
  return (
    <div
      data-slot="plan-picker"
      className={cn("flex flex-col gap-6", className)}
    >
      {yearly && (
        <div
          role="radiogroup"
          aria-label={`${labels.monthly} / ${labels.yearly}`}
          className="mx-auto flex items-center gap-1 rounded-full border p-1 text-sm"
        >
          {(["monthly", "yearly"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={interval === value}
              onClick={() => setInterval(value)}
              className={cn(
                "rounded-full px-3 py-1 text-muted-foreground",
                interval === value && "bg-primary text-primary-foreground"
              )}
            >
              {labels[value]}
              {value === "yearly" && (
                <span
                  className={cn(
                    "ml-1.5 text-xs",
                    interval === value ? "opacity-80" : "text-success"
                  )}
                >
                  {labels.yearlyHint}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
      <ul className="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">
        {plans.map((plan) => {
          const isCurrent = plan.id === current
          const price =
            interval === "yearly" && plan.price.yearly
              ? plan.price.yearly
              : plan.price.monthly
          return (
            <li
              key={plan.id}
              className={cn(
                "relative flex flex-col gap-5 rounded-xl border bg-card p-5",
                plan.badge && "border-primary shadow-sm ring-1 ring-primary"
              )}
            >
              {plan.badge && (
                <span className="absolute -top-2.5 left-5 rounded-full bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground">
                  {plan.badge}
                </span>
              )}
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold">{plan.name}</h3>
                {plan.description && (
                  <p className="text-sm text-muted-foreground">
                    {plan.description}
                  </p>
                )}
              </div>
              <p className="flex items-baseline gap-1.5">
                <span className="text-3xl font-semibold tracking-tight tabular-nums">
                  {price}
                </span>
                {plan.unit && (
                  <span className="text-sm text-muted-foreground">
                    {plan.unit}
                  </span>
                )}
              </p>
              <ul className="flex flex-1 flex-col gap-2 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <CheckIcon
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0 text-success"
                    />
                    {feature}
                  </li>
                ))}
              </ul>
              {isCurrent ? (
                <Button variant="outline" disabled>
                  {labels.current}
                </Button>
              ) : plan.contactHref ? (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<LinkAs href={plan.contactHref} />}
                >
                  {labels.contact}
                </Button>
              ) : (
                <Button
                  variant={plan.badge ? "default" : "outline"}
                  onClick={() => onChoose?.(plan.id, interval)}
                >
                  {labels.choose.replace("{plan}", plan.name)}
                </Button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
