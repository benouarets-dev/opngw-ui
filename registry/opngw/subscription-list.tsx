"use client"

import {
  CalendarClockIcon,
  PauseIcon,
  PlayIcon,
  RefreshCcwIcon,
  SkipForwardIcon,
  XCircleIcon,
} from "lucide-react"
import * as React from "react"

import {
  formatDate,
  formatMoney,
  type MoneyFormat,
} from "@/components/opngw/commerce-format"
import { StatusBadge, type Tone } from "@/components/opngw/status-badge"
import {
  type BillingInterval,
  intervalText,
  SUBSCRIPTION_PLANS_LABELS,
} from "@/components/opngw/subscription-plans"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

export type SubscriptionStatus = "active" | "paused" | "past_due" | "cancelled"

export type CancelReason =
  | "too_expensive"
  | "too_much_product"
  | "quality"
  | "switching"
  | "no_longer_needed"
  | "other"

/** A customer's subscription; money in cents, dates as `YYYY-MM-DD`. */
export interface Subscription {
  id: string
  customer: { name: string; email: string }
  product: string
  variant?: string
  imageUrl?: string
  plan: string
  interval: BillingInterval
  intervalCount: number
  /** Price of one charge. */
  price: number
  quantity: number
  status: SubscriptionStatus
  nextBillingDate: string | null
  createdAt: string
  /** Paused until this date; `null` for indefinitely. */
  pausedUntil?: string | null
  cancelReason?: CancelReason
  /** Charges so far. */
  charges?: number
}

/** A product a subscription can be swapped to. */
export interface SwapOption {
  id: string
  product: string
  variant?: string
  imageUrl?: string
  price: number
}

/** One change as `onAction` reports it. */
export type SubscriptionAction =
  | { type: "pause"; until: string | null }
  | { type: "resume" }
  | { type: "skip"; date: string }
  | { type: "swap"; to: SwapOption }
  | { type: "cancel"; reason: CancelReason; comment?: string }

/** The texts of the subscription list. */
export interface SubscriptionListLabels {
  statuses: Record<SubscriptionStatus, string>
  reasons: Record<CancelReason, string>
  all: string
  customer: string
  product: string
  plan: string
  next: string
  price: string
  status: string
  actions: string
  pause: string
  resume: string
  skip: string
  swap: string
  cancel: string
  pauseTitle: string
  pauseFor: string
  indefinitely: string
  /** `{n}` billing cycles. */
  cycles: string
  swapTitle: string
  cancelTitle: string
  cancelDescription: string
  reason: string
  comment: string
  keep: string
  confirmCancel: string
  confirm: string
  close: string
  /** Paused until `{date}`. */
  pausedUntil: string
  /** `{price}` every `{interval}`. */
  every: string
  /** Offer instead of cancelling: skip the next delivery. */
  retention: string
  empty: string
  intervals: (typeof SUBSCRIPTION_PLANS_LABELS)["intervals"]
}

export const SUBSCRIPTION_LIST_LABELS: SubscriptionListLabels = {
  statuses: {
    active: "Active",
    paused: "Paused",
    past_due: "Past due",
    cancelled: "Cancelled",
  },
  reasons: {
    too_expensive: "It's too expensive",
    too_much_product: "I have too much product",
    quality: "Not happy with the quality",
    switching: "Switching to another brand",
    no_longer_needed: "I no longer need it",
    other: "Other",
  },
  all: "All",
  customer: "Customer",
  product: "Product",
  plan: "Plan",
  next: "Next charge",
  price: "Price",
  status: "Status",
  actions: "Actions",
  pause: "Pause",
  resume: "Resume",
  skip: "Skip next",
  swap: "Swap",
  cancel: "Cancel",
  pauseTitle: "Pause subscription",
  pauseFor: "Pause for",
  indefinitely: "Until I resume",
  cycles: "{n} billing cycles",
  swapTitle: "Swap product",
  cancelTitle: "Cancel subscription",
  cancelDescription: "Tell us why, it helps us improve.",
  reason: "Reason",
  comment: "Anything else? (optional)",
  keep: "Keep subscription",
  confirmCancel: "Cancel subscription",
  confirm: "Confirm",
  close: "Close",
  pausedUntil: "Paused until {date}",
  every: "{price} every {interval}",
  retention: "Too much at home? Skip the next delivery instead.",
  empty: "No subscriptions.",
  intervals: SUBSCRIPTION_PLANS_LABELS.intervals,
}

const TONE: Record<SubscriptionStatus, Tone> = {
  active: "success",
  paused: "warning",
  past_due: "danger",
  cancelled: "neutral",
}

function addInterval(iso: string, interval: BillingInterval, count: number) {
  const d = new Date(`${iso}T00:00:00Z`)
  if (interval === "day") d.setUTCDate(d.getUTCDate() + count)
  if (interval === "week") d.setUTCDate(d.getUTCDate() + 7 * count)
  if (interval === "month") d.setUTCMonth(d.getUTCMonth() + count)
  if (interval === "year") d.setUTCFullYear(d.getUTCFullYear() + count)
  return d.toISOString().slice(0, 10)
}

type Dialogs = "pause" | "swap" | "cancel" | null

/**
 * Subscriptions with their management actions: pause (for some billing cycles or until
 * resumed), resume, skip the next charge, swap the product, and cancel with a reason (and a
 * skip offer to keep the customer). `variant="admin"` is a filterable table of all customers'
 * subscriptions; `variant="customer"` the cards a customer sees in their account. Keeps its own
 * copy and reports each change through `onAction`.
 */
export function SubscriptionList({
  subscriptions: initial,
  variant = "admin",
  swapOptions = [],
  onAction,
  locale = "en-US",
  currency = "EUR",
  labels: custom,
  className,
}: MoneyFormat & {
  subscriptions: Subscription[]
  variant?: "admin" | "customer"
  swapOptions?: SwapOption[]
  onAction?: (id: string, action: SubscriptionAction) => void
  labels?: Partial<SubscriptionListLabels>
  className?: string
}) {
  const labels = { ...SUBSCRIPTION_LIST_LABELS, ...custom }
  const [subs, setSubs] = React.useState(initial)
  const [filter, setFilter] = React.useState<SubscriptionStatus | "all">("all")
  const [dialog, setDialog] = React.useState<{ id: string; kind: Dialogs }>({
    id: "",
    kind: null,
  })
  const money = { locale, currency }
  const current = subs.find((s) => s.id === dialog.id)

  function act(id: string, action: SubscriptionAction) {
    setSubs((all) =>
      all.map((s) => {
        if (s.id !== id) return s
        switch (action.type) {
          case "pause":
            return {
              ...s,
              status: "paused",
              pausedUntil: action.until,
              nextBillingDate: action.until,
            }
          case "resume":
            return {
              ...s,
              status: "active",
              pausedUntil: undefined,
              nextBillingDate:
                s.nextBillingDate ??
                addInterval(
                  new Date().toISOString().slice(0, 10),
                  s.interval,
                  s.intervalCount
                ),
            }
          case "skip":
            return {
              ...s,
              nextBillingDate: addInterval(
                action.date,
                s.interval,
                s.intervalCount
              ),
            }
          case "swap":
            return {
              ...s,
              product: action.to.product,
              variant: action.to.variant,
              imageUrl: action.to.imageUrl,
              price: action.to.price,
            }
          case "cancel":
            return {
              ...s,
              status: "cancelled",
              cancelReason: action.reason,
              nextBillingDate: null,
            }
        }
      })
    )
    onAction?.(id, action)
    setDialog({ id: "", kind: null })
  }

  const actions = (s: Subscription, size: "xs" | "sm" = "xs") =>
    s.status === "cancelled" ? null : (
      <div className="flex flex-wrap gap-1">
        {s.status === "paused" ? (
          <Button
            size={size}
            variant="outline"
            onClick={() => act(s.id, { type: "resume" })}
          >
            <PlayIcon /> {labels.resume}
          </Button>
        ) : (
          <>
            <Button
              size={size}
              variant="outline"
              onClick={() => setDialog({ id: s.id, kind: "pause" })}
            >
              <PauseIcon /> {labels.pause}
            </Button>
            {s.nextBillingDate && (
              <Button
                size={size}
                variant="outline"
                onClick={() =>
                  act(s.id, { type: "skip", date: s.nextBillingDate! })
                }
              >
                <SkipForwardIcon /> {labels.skip}
              </Button>
            )}
          </>
        )}
        {swapOptions.length > 0 && (
          <Button
            size={size}
            variant="outline"
            onClick={() => setDialog({ id: s.id, kind: "swap" })}
          >
            <RefreshCcwIcon /> {labels.swap}
          </Button>
        )}
        <Button
          size={size}
          variant="ghost"
          onClick={() => setDialog({ id: s.id, kind: "cancel" })}
        >
          <XCircleIcon /> {labels.cancel}
        </Button>
      </div>
    )

  const next = (s: Subscription) =>
    s.status === "paused"
      ? s.pausedUntil
        ? labels.pausedUntil.replace(
            "{date}",
            formatDate(s.pausedUntil, locale)
          )
        : labels.statuses.paused
      : s.nextBillingDate
        ? formatDate(s.nextBillingDate, locale)
        : "—"

  const thumb = (s: { imageUrl?: string }, size = "size-10") => (
    <div
      className={cn(
        "shrink-0 overflow-hidden rounded-md border bg-muted",
        size
      )}
    >
      {s.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={s.imageUrl} alt="" className="size-full object-cover" />
      )}
    </div>
  )

  const visible = subs.filter((s) => filter === "all" || s.status === filter)

  return (
    <div
      data-slot="subscription-list"
      className={cn("flex flex-col gap-3", className)}
    >
      {variant === "admin" ? (
        <Card className="gap-0 py-0">
          <div className="flex flex-wrap gap-1 border-b p-2">
            {(
              ["all", "active", "paused", "past_due", "cancelled"] as const
            ).map((f) => (
              <Button
                key={f}
                size="xs"
                variant={filter === f ? "secondary" : "ghost"}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f === "all" ? labels.all : labels.statuses[f]}
                <span className="text-muted-foreground tabular-nums">
                  {f === "all"
                    ? subs.length
                    : subs.filter((s) => s.status === f).length}
                </span>
              </Button>
            ))}
          </div>
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[52rem] text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr className="border-b">
                  {/* The customer stays in view while the other columns scroll. */}
                  <th className="sticky left-0 z-10 bg-card px-3 py-2 font-medium shadow-[inset_-1px_0_0_var(--color-border)]">
                    {labels.customer}
                  </th>
                  <th className="px-3 py-2 font-medium">{labels.product}</th>
                  <th className="px-3 py-2 font-medium">{labels.plan}</th>
                  <th className="px-3 py-2 font-medium">{labels.next}</th>
                  <th className="px-3 py-2 font-medium">{labels.status}</th>
                  <th className="px-3 py-2 font-medium">
                    <span className="sr-only">{labels.actions}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-muted-foreground"
                    >
                      {labels.empty}
                    </td>
                  </tr>
                )}
                {visible.map((s) => (
                  <tr key={s.id} className="border-b last:border-0">
                    <td className="sticky left-0 z-10 max-w-40 bg-card px-3 py-2 shadow-[inset_-1px_0_0_var(--color-border)] sm:max-w-none">
                      <p className="truncate font-medium">{s.customer.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {s.customer.email}
                      </p>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        {thumb(s, "size-8")}
                        <span>
                          {s.product}
                          {s.quantity > 1 && ` × ${s.quantity}`}
                          {s.variant && (
                            <span className="block text-xs text-muted-foreground">
                              {s.variant}
                            </span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {labels.every
                        .replace(
                          "{price}",
                          formatMoney(s.price * s.quantity, money)
                        )
                        .replace(
                          "{interval}",
                          intervalText(s.interval, s.intervalCount, labels)
                        )}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                      {next(s)}
                    </td>
                    <td className="px-3 py-2">
                      <StatusBadge tone={TONE[s.status]}>
                        {labels.statuses[s.status]}
                      </StatusBadge>
                      {s.cancelReason && (
                        <span className="block text-xs text-muted-foreground">
                          {labels.reasons[s.cancelReason]}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2">{actions(s)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {subs.map((s) => (
            <li key={s.id}>
              <Card className="gap-3 px-4">
                <div className="flex items-start gap-3">
                  {thumb(s, "size-16")}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{s.product}</p>
                      <StatusBadge tone={TONE[s.status]}>
                        {labels.statuses[s.status]}
                      </StatusBadge>
                    </div>
                    {s.variant && (
                      <p className="text-sm text-muted-foreground">
                        {s.variant}
                      </p>
                    )}
                    <p className="text-sm">
                      {labels.every
                        .replace(
                          "{price}",
                          formatMoney(s.price * s.quantity, money)
                        )
                        .replace(
                          "{interval}",
                          intervalText(s.interval, s.intervalCount, labels)
                        )}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                      <CalendarClockIcon aria-hidden className="size-3.5" />
                      {labels.next}: {next(s)}
                    </p>
                  </div>
                </div>
                {actions(s, "sm")}
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={!!dialog.kind}
        onOpenChange={(o) => !o && setDialog({ id: "", kind: null })}
      >
        <DialogContent>
          {current && dialog.kind === "pause" && (
            <PauseForm
              sub={current}
              labels={labels}
              onCancel={() => setDialog({ id: "", kind: null })}
              onPause={(until) => act(current.id, { type: "pause", until })}
            />
          )}
          {current && dialog.kind === "swap" && (
            <>
              <DialogHeader>
                <DialogTitle>{labels.swapTitle}</DialogTitle>
              </DialogHeader>
              <ul className="flex flex-col gap-2">
                {swapOptions.map((o) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      onClick={() => act(current.id, { type: "swap", to: o })}
                      className="flex w-full items-center gap-3 rounded-lg border p-2 text-left text-sm hover:bg-muted/50"
                    >
                      {thumb(o)}
                      <span className="flex-1">
                        {o.product}
                        {o.variant && (
                          <span className="block text-xs text-muted-foreground">
                            {o.variant}
                          </span>
                        )}
                      </span>
                      <span className="tabular-nums">
                        {formatMoney(o.price, money)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          {current && dialog.kind === "cancel" && (
            <CancelForm
              sub={current}
              labels={labels}
              onKeep={() => setDialog({ id: "", kind: null })}
              onSkip={() =>
                current.nextBillingDate &&
                act(current.id, { type: "skip", date: current.nextBillingDate })
              }
              onCancel={(reason, comment) =>
                act(current.id, { type: "cancel", reason, comment })
              }
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function PauseForm({
  sub,
  labels,
  onCancel,
  onPause,
}: {
  sub: Subscription
  labels: SubscriptionListLabels
  onCancel: () => void
  onPause: (until: string | null) => void
}) {
  const [cycles, setCycles] = React.useState("1")
  const id = React.useId()
  const base = sub.nextBillingDate ?? new Date().toISOString().slice(0, 10)
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        onPause(
          cycles === "0"
            ? null
            : addInterval(
                base,
                sub.interval,
                sub.intervalCount * Number(cycles)
              )
        )
      }}
    >
      <DialogHeader>
        <DialogTitle>{labels.pauseTitle}</DialogTitle>
        <DialogDescription>{sub.product}</DialogDescription>
      </DialogHeader>
      <Field>
        <FieldLabel htmlFor={`${id}-for`}>{labels.pauseFor}</FieldLabel>
        <NativeSelect
          id={`${id}-for`}
          className="w-full"
          value={cycles}
          onChange={(e) => setCycles(e.currentTarget.value)}
        >
          {["1", "2", "3", "6"].map((n) => (
            <NativeSelectOption key={n} value={n}>
              {labels.cycles.replace("{n}", n)}
            </NativeSelectOption>
          ))}
          <NativeSelectOption value="0">
            {labels.indefinitely}
          </NativeSelectOption>
        </NativeSelect>
      </Field>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {labels.close}
        </Button>
        <Button type="submit">{labels.pause}</Button>
      </DialogFooter>
    </form>
  )
}

function CancelForm({
  sub,
  labels,
  onKeep,
  onSkip,
  onCancel,
}: {
  sub: Subscription
  labels: SubscriptionListLabels
  onKeep: () => void
  onSkip: () => void
  onCancel: (reason: CancelReason, comment?: string) => void
}) {
  const [reason, setReason] = React.useState<CancelReason | "">("")
  const [comment, setComment] = React.useState("")
  const id = React.useId()
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (reason) onCancel(reason, comment.trim() || undefined)
      }}
    >
      <DialogHeader>
        <DialogTitle>{labels.cancelTitle}</DialogTitle>
        <DialogDescription>
          {sub.product} — {labels.cancelDescription}
        </DialogDescription>
      </DialogHeader>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">{labels.reason}</legend>
        {(Object.keys(labels.reasons) as CancelReason[]).map((r) => (
          <label key={r} className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name={`${id}-reason`}
              className="size-4 accent-primary"
              checked={reason === r}
              onChange={() => setReason(r)}
            />
            {labels.reasons[r]}
          </label>
        ))}
      </fieldset>
      {reason === "too_much_product" && sub.nextBillingDate && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-muted p-3 text-sm">
          <span className="flex-1">{labels.retention}</span>
          <Button type="button" size="sm" onClick={onSkip}>
            <SkipForwardIcon /> {labels.skip}
          </Button>
        </div>
      )}
      <Field>
        <FieldLabel htmlFor={`${id}-comment`}>{labels.comment}</FieldLabel>
        <Textarea
          id={`${id}-comment`}
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.currentTarget.value)}
        />
      </Field>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onKeep}>
          {labels.keep}
        </Button>
        <Button type="submit" variant="destructive" disabled={!reason}>
          {labels.confirmCancel}
        </Button>
      </DialogFooter>
    </form>
  )
}
