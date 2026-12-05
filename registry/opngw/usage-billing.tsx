"use client"

import { CreditCardIcon, DownloadIcon } from "lucide-react"
import * as React from "react"

import { type Plan, PlanPicker } from "@/components/opngw/plan-picker"
import { StatusBadge, type Tone } from "@/components/opngw/status-badge"
import { type UsageItem, UsageMeter } from "@/components/opngw/usage-meter"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

/** An invoice in the history. */
export interface BillingInvoice {
  /** Invoice number. */
  id: string
  /** `YYYY-MM-DD`. */
  date: string
  /** Formatted, e.g. "$184.20". */
  amount: string
  /** Payment state, shown as a status badge. */
  status: "paid" | "open" | "overdue" | "refunded"
  /** The PDF (rendered with `linkAs`). */
  href?: string
}

/** The texts of the usage and billing page. */
export interface UsageBillingLabels {
  plan: string
  changePlan: string
  changePlanDescription: string
  /** `{date}`. */
  renews: string
  seats: string
  usage: string
  estimate: string
  estimateHint: string
  payment: string
  updatePayment: string
  /** `{brand}`, `{last4}`, `{exp}`. */
  card: string
  invoices: string
  download: string
  status: Record<BillingInvoice["status"], string>
  noInvoices: string
}

export const USAGE_BILLING_LABELS: UsageBillingLabels = {
  plan: "Current plan",
  changePlan: "Change plan",
  changePlanDescription: "The new price applies from the next billing period.",
  renews: "Renews on {date}",
  seats: "Seats",
  usage: "Usage this period",
  estimate: "Estimated bill",
  estimateHint: "Base price plus usage above the included amounts so far.",
  payment: "Payment method",
  updatePayment: "Update",
  card: "{brand} ending in {last4}, expires {exp}",
  invoices: "Invoices",
  download: "Download {id}",
  status: {
    paid: "Paid",
    open: "Open",
    overdue: "Overdue",
    refunded: "Refunded",
  },
  noInvoices: "No invoices yet.",
}

const TONE: Record<BillingInvoice["status"], Tone> = {
  paid: "success",
  open: "info",
  overdue: "danger",
  refunded: "neutral",
}

/**
 * A usage and billing page: the current plan with price, renewal date and seats and a "Change plan"
 * dialog (the `PlanPicker`), usage against the quotas (the `UsageMeter`) with the estimated bill,
 * the payment method, and the invoice history with downloads. Data comes formatted from the
 * application; `onChoosePlan` and `onUpdatePayment` start the flows (without them the page is
 * read-only).
 */
export function UsageBilling({
  plans,
  currentPlan,
  renewsAt,
  seats,
  usage,
  period,
  estimate,
  card,
  invoices = [],
  onChoosePlan,
  onUpdatePayment,
  locale = "en-US",
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  /** The plans, for the name and price and the change dialog. */
  plans: Plan[]
  /** Id of the current plan. */
  currentPlan: string
  /** `YYYY-MM-DD`. */
  renewsAt?: string
  /** Seats used of the plan's total. */
  seats?: { used: number; total: number }
  /** Usage against the quotas (the `UsageMeter` items). */
  usage: UsageItem[]
  /** e.g. "Dec 1 – Dec 31". */
  period?: React.ReactNode
  /** Formatted, e.g. "€212.40". */
  estimate?: string
  /** The payment card; the block is hidden without it. */
  card?: { brand: string; last4: string; exp: string }
  /** Invoice history, newest first. */
  invoices?: BillingInvoice[]
  /** Adds "Change plan" and the plan dialog. */
  onChoosePlan?: (plan: string, interval: "monthly" | "yearly") => void
  /** Adds "Update" to the payment method. */
  onUpdatePayment?: () => void
  /** BCP 47 locale for the dates. */
  locale?: string
  /** The link component for invoice downloads, e.g. Next's `Link`. */
  linkAs?: React.ElementType
  /** Texts; defaults to `USAGE_BILLING_LABELS`. */
  labels?: Partial<UsageBillingLabels>
  /** Classes for the root. */
  className?: string
}) {
  const labels = {
    ...USAGE_BILLING_LABELS,
    ...custom,
    status: { ...USAGE_BILLING_LABELS.status, ...custom?.status },
  }
  const [open, setOpen] = React.useState(false)
  const plan = plans.find((p) => p.id === currentPlan)
  const date = new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  })
  const fmt = (d: string) => date.format(Date.parse(`${d}T00:00:00Z`))
  const box = "flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-5"
  return (
    <div
      data-slot="usage-billing"
      className={cn("flex min-w-0 flex-col gap-6", className)}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <section className={cn(box, "lg:col-span-2")}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="text-sm text-muted-foreground">{labels.plan}</h2>
              <p className="text-2xl font-semibold tracking-tight">
                {plan?.name ?? currentPlan}
                {plan && (
                  <span className="ml-2 text-base font-normal text-muted-foreground">
                    {plan.price.monthly} {plan.unit}
                  </span>
                )}
              </p>
              {renewsAt && (
                <p className="text-sm text-muted-foreground">
                  {labels.renews.replace("{date}", fmt(renewsAt))}
                </p>
              )}
            </div>
            {onChoosePlan && (
              <Button variant="outline" onClick={() => setOpen(true)}>
                {labels.changePlan}
              </Button>
            )}
          </div>
          {seats && (
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-sm">
                <span>{labels.seats}</span>
                <span className="text-muted-foreground tabular-nums">
                  {seats.used} / {seats.total}
                </span>
              </div>
              <div
                role="meter"
                aria-label={labels.seats}
                aria-valuemin={0}
                aria-valuemax={seats.total}
                aria-valuenow={seats.used}
                aria-valuetext={`${seats.used} / ${seats.total}`}
                className="flex h-2 gap-0.5 overflow-hidden rounded-sm"
              >
                {seats.total <= 40 ? (
                  Array.from({ length: seats.total }, (_, i) => (
                    <span
                      key={i}
                      className={cn(
                        "flex-1 rounded-sm",
                        i < seats.used ? "bg-primary" : "bg-muted"
                      )}
                    />
                  ))
                ) : (
                  // Past 40 seats the segments get too thin; one bar instead.
                  <span className="flex-1 rounded-sm bg-muted">
                    <span
                      className="block h-full rounded-sm bg-primary"
                      style={{
                        width: `${Math.min(100, (seats.used / seats.total) * 100)}%`,
                      }}
                    />
                  </span>
                )}
              </div>
            </div>
          )}
        </section>
        <section className={box}>
          <h2 className="text-sm text-muted-foreground">{labels.estimate}</h2>
          <p className="text-3xl font-semibold tracking-tight tabular-nums">
            {estimate ?? "–"}
          </p>
          <p className="text-xs text-muted-foreground">{labels.estimateHint}</p>
        </section>
      </div>
      <UsageMeter items={usage} title={labels.usage} period={period} />
      <div className="grid gap-4 lg:grid-cols-3">
        {card && (
          <section className={box}>
            <h2 className="text-sm text-muted-foreground">{labels.payment}</h2>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-12 items-center justify-center rounded-md border bg-muted">
                <CreditCardIcon className="size-4" aria-hidden />
              </span>
              <p className="flex-1 text-sm">
                {labels.card
                  .replace("{brand}", card.brand)
                  .replace("{last4}", card.last4)
                  .replace("{exp}", card.exp)}
              </p>
            </div>
            {onUpdatePayment && (
              <Button
                size="sm"
                variant="outline"
                className="self-start"
                onClick={onUpdatePayment}
              >
                {labels.updatePayment}
              </Button>
            )}
          </section>
        )}
        <section className={cn(box, card ? "lg:col-span-2" : "lg:col-span-3")}>
          <h2 className="text-sm text-muted-foreground">{labels.invoices}</h2>
          {invoices.length === 0 ? (
            <p className="text-sm text-muted-foreground">{labels.noInvoices}</p>
          ) : (
            <ul className="-mx-5 divide-y border-t">
              {invoices.map((inv) => (
                <li
                  key={inv.id}
                  className="flex items-center gap-3 px-5 py-2.5 text-sm"
                >
                  <time
                    dateTime={inv.date}
                    className="text-muted-foreground sm:w-28"
                  >
                    {fmt(inv.date)}
                  </time>
                  <span className="hidden flex-1 font-mono text-xs sm:block">
                    {inv.id}
                  </span>
                  <span className="flex-1 sm:hidden" />
                  <StatusBadge tone={TONE[inv.status]}>
                    {labels.status[inv.status]}
                  </StatusBadge>
                  <span className="w-20 text-right font-medium tabular-nums">
                    {inv.amount}
                  </span>
                  {inv.href ? (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={labels.download.replace("{id}", inv.id)}
                      nativeButton={false}
                      render={<LinkAs href={inv.href} />}
                    >
                      <DownloadIcon />
                    </Button>
                  ) : (
                    <span className="size-8" />
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      {onChoosePlan && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle>{labels.changePlan}</DialogTitle>
              <DialogDescription>
                {labels.changePlanDescription}
              </DialogDescription>
            </DialogHeader>
            <PlanPicker
              plans={plans}
              current={currentPlan}
              onChoose={(p, interval) => {
                onChoosePlan(p, interval)
                setOpen(false)
              }}
              linkAs={LinkAs}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
