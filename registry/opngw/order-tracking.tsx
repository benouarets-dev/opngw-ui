"use client"

import * as React from "react"
import {
  CheckIcon,
  ClipboardListIcon,
  ExternalLinkIcon,
  HomeIcon,
  PackageIcon,
  SearchIcon,
  TruckIcon,
} from "lucide-react"

import { formatDate, formatDateTime } from "@/components/opngw/commerce-format"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The stages of a shipment. */
export type TrackingStatus =
  | "ordered"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "exception"

/** A scan of the carrier. */
export interface TrackingEvent {
  /** ISO date-time. */
  at: string
  description: string
  location?: string
}

/** A shipment of an order. */
export interface Shipment {
  orderNumber: string
  status: TrackingStatus
  carrier: string
  trackingNumber: string
  /** The carrier's tracking page. */
  trackingUrl?: string
  /** ISO date of the expected delivery. */
  eta?: string
  /** ISO date-time of the delivery. */
  deliveredAt?: string
  /** What went wrong for `exception`. */
  exception?: string
  /** When each stage was reached (ISO). */
  stageTimes?: Partial<Record<TrackingStatus, string>>
  events: TrackingEvent[]
  items?: { name: string; image?: string; quantity: number }[]
}

/** The texts of the tracking views; `{date}`, `{carrier}`, `{count}`. */
export interface OrderTrackingLabels {
  order: string
  status: Record<TrackingStatus, string>
  eta: string
  deliveredOn: string
  carrier: string
  trackingNumber: string
  trackOnCarrier: string
  history: string
  items: string
  progress: string
  lookupTitle: string
  lookupDescription: string
  orderNumber: string
  email: string
  lookup: string
  notFound: string
  required: string
  showAll: string
}

export const ORDER_TRACKING_LABELS: OrderTrackingLabels = {
  order: "Order {number}",
  status: {
    ordered: "Ordered",
    packed: "Packed",
    shipped: "Shipped",
    out_for_delivery: "Out for delivery",
    delivered: "Delivered",
    exception: "Delivery problem",
  },
  eta: "Arriving {date}",
  deliveredOn: "Delivered {date}",
  carrier: "Carrier",
  trackingNumber: "Tracking number",
  trackOnCarrier: "Track on {carrier}",
  history: "Shipment history",
  items: "In this shipment",
  progress: "Shipment progress",
  lookupTitle: "Track your order",
  lookupDescription:
    "Enter your order number and the email you used at checkout.",
  orderNumber: "Order number",
  email: "Email",
  lookup: "Track",
  notFound: "We couldn't find an order with these details.",
  required: "Required",
  showAll: "Show all {count} updates",
}

const STAGES: TrackingStatus[] = [
  "ordered",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
]
const ICONS: Record<TrackingStatus, React.ElementType> = {
  ordered: ClipboardListIcon,
  packed: PackageIcon,
  shipped: TruckIcon,
  out_for_delivery: TruckIcon,
  delivered: HomeIcon,
  exception: PackageIcon,
}

/**
 * Where an order is: the stage headline with the ETA (or delivery date), a progress of the
 * five stages (horizontal `steps`, or a `compact` bar), carrier and tracking number with a link
 * to the carrier, the items of the shipment and the scan history (newest first). An `exception`
 * marks the current stage red with its message.
 */
export function OrderTracking({
  shipment,
  variant = "steps",
  historyLimit = 4,
  locale,
  labels: custom,
  className,
}: {
  shipment: Shipment
  variant?: "steps" | "compact"
  /** Scans shown before "Show all". */
  historyLimit?: number
  locale?: string
  labels?: Partial<Omit<OrderTrackingLabels, "status">> & {
    status?: Partial<Record<TrackingStatus, string>>
  }
  className?: string
}) {
  const labels = {
    ...ORDER_TRACKING_LABELS,
    ...custom,
    status: { ...ORDER_TRACKING_LABELS.status, ...custom?.status },
  }
  const [all, setAll] = React.useState(false)
  const failed = shipment.status === "exception"
  const reached = failed
    ? Math.max(0, STAGES.findIndex((s) => !shipment.stageTimes?.[s]) - 1)
    : STAGES.indexOf(shipment.status)
  const events = [...shipment.events].sort((a, b) => b.at.localeCompare(a.at))
  const headline =
    shipment.status === "delivered" && shipment.deliveredAt
      ? labels.deliveredOn.replace(
          "{date}",
          formatDate(shipment.deliveredAt, locale, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })
        )
      : shipment.eta && !failed
        ? labels.eta.replace(
            "{date}",
            formatDate(shipment.eta, locale, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })
          )
        : labels.status[shipment.status]
  const pct = (reached / (STAGES.length - 1)) * 100
  return (
    <section
      data-slot="order-tracking"
      aria-label={labels.order.replace("{number}", shipment.orderNumber)}
      className={cn("flex flex-col gap-6", className)}
    >
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">
          {labels.order.replace("{number}", shipment.orderNumber)}
        </p>
        <h2 className="text-xl font-semibold">{headline}</h2>
        <p
          className={cn(
            "text-sm font-medium",
            failed ? "text-destructive" : "text-success"
          )}
        >
          {labels.status[shipment.status]}
          {failed && shipment.exception && (
            <span className="font-normal text-muted-foreground">
              {" "}
              — {shipment.exception}
            </span>
          )}
        </p>
      </header>
      {variant === "steps" ? (
        <ol aria-label={labels.progress} className="grid grid-cols-5 gap-1">
          {STAGES.map((s, i) => {
            const Icon = ICONS[s]
            const done = i <= reached
            const current = i === reached
            const bad = failed && i === reached + 1
            return (
              <li
                key={s}
                aria-current={current ? "step" : undefined}
                className="relative flex flex-col items-center gap-2 text-center"
              >
                {i > 0 && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-4 right-1/2 -z-0 h-0.5 w-full",
                      i <= reached ? "bg-primary" : "bg-border"
                    )}
                  />
                )}
                <span
                  className={cn(
                    "relative z-10 flex size-8 items-center justify-center rounded-full border-2 bg-background",
                    done && "border-primary bg-primary text-primary-foreground",
                    current && !failed && "ring-4 ring-primary/20",
                    bad && "border-destructive text-destructive"
                  )}
                >
                  {done && !current ? (
                    <CheckIcon className="size-4" />
                  ) : (
                    <Icon className="size-4" />
                  )}
                </span>
                <span
                  className={cn(
                    "text-xs",
                    done ? "font-medium" : "text-muted-foreground"
                  )}
                >
                  {labels.status[s]}
                </span>
                {shipment.stageTimes?.[s] && (
                  <span className="hidden text-[11px] text-muted-foreground sm:block">
                    {formatDate(shipment.stageTimes[s]!, locale, {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      ) : (
        <div className="flex flex-col gap-2">
          <div
            role="progressbar"
            aria-label={labels.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct)}
            aria-valuetext={labels.status[shipment.status]}
            className="h-2 overflow-hidden rounded-full bg-muted"
          >
            <div
              className={cn(
                "h-full rounded-full",
                failed ? "bg-destructive" : "bg-primary"
              )}
              style={{ width: `${Math.max(6, pct)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{labels.status.ordered}</span>
            <span>{labels.status.delivered}</span>
          </div>
        </div>
      )}
      <dl className="grid gap-4 rounded-xl border p-4 text-sm sm:grid-cols-[1fr_1fr_auto] sm:items-center">
        <div>
          <dt className="text-xs text-muted-foreground">{labels.carrier}</dt>
          <dd className="font-medium">{shipment.carrier}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">
            {labels.trackingNumber}
          </dt>
          <dd className="font-mono">{shipment.trackingNumber}</dd>
        </div>
        {shipment.trackingUrl && (
          <Button
            variant="outline"
            size="sm"
            render={
              <a href={shipment.trackingUrl} target="_blank" rel="noreferrer" />
            }
            nativeButton={false}
          >
            {labels.trackOnCarrier.replace("{carrier}", shipment.carrier)}
            <ExternalLinkIcon />
          </Button>
        )}
      </dl>
      {shipment.items && shipment.items.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">{labels.items}</h3>
          <ul className="flex flex-wrap gap-3">
            {shipment.items.map((it) => (
              <li key={it.name} className="flex items-center gap-2 text-sm">
                <span className="relative size-12 overflow-hidden rounded-lg bg-muted">
                  {it.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={it.image}
                      alt=""
                      className="size-full object-cover"
                    />
                  )}
                </span>
                <span>
                  {it.name}{" "}
                  <span className="text-muted-foreground">× {it.quantity}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">{labels.history}</h3>
        <ol className="relative flex flex-col gap-4 border-l pl-5">
          {(all ? events : events.slice(0, historyLimit)).map((e, i) => (
            <li key={e.at + e.description} className="relative text-sm">
              <span
                aria-hidden
                className={cn(
                  "absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full border-2 border-background",
                  i === 0
                    ? failed
                      ? "bg-destructive"
                      : "bg-primary"
                    : "bg-muted-foreground/40"
                )}
              />
              <p className={cn(i === 0 && "font-medium")}>{e.description}</p>
              <p className="text-xs text-muted-foreground">
                <time dateTime={e.at}>{formatDateTime(e.at, locale)}</time>
                {e.location && ` · ${e.location}`}
              </p>
            </li>
          ))}
        </ol>
        {!all && events.length > historyLimit && (
          <Button
            variant="link"
            size="sm"
            className="self-start px-0"
            onClick={() => setAll(true)}
          >
            {labels.showAll.replace("{count}", String(events.length))}
          </Button>
        )}
      </div>
    </section>
  )
}

/**
 * The order lookup form for guests: order number and email, `onLookup` answers with the
 * shipment or `null` (then "not found").
 */
export function TrackingLookup({
  onLookup,
  labels: custom,
  className,
}: {
  onLookup: (orderNumber: string, email: string) => Promise<boolean> | boolean
  labels?: Partial<Omit<OrderTrackingLabels, "status">>
  className?: string
}) {
  const labels = { ...ORDER_TRACKING_LABELS, ...custom }
  const id = React.useId()
  const [error, setError] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const input =
    "h-10 rounded-lg border bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
  return (
    <form
      data-slot="tracking-lookup"
      noValidate
      className={cn("flex flex-col gap-4 rounded-xl border p-6", className)}
      onSubmit={async (e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        const order = String(f.get("order") ?? "").trim()
        const email = String(f.get("email") ?? "").trim()
        if (!order || !email) return setError(labels.required)
        setBusy(true)
        const ok = await onLookup(order, email)
        setBusy(false)
        setError(ok ? null : labels.notFound)
      }}
    >
      <div>
        <h2 className="text-lg font-semibold">{labels.lookupTitle}</h2>
        <p className="text-sm text-muted-foreground">
          {labels.lookupDescription}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label
          className="flex flex-col gap-1 text-xs text-muted-foreground"
          htmlFor={`${id}-o`}
        >
          {labels.orderNumber}
          <input
            id={`${id}-o`}
            name="order"
            className={input}
            placeholder="#1042"
          />
        </label>
        <label
          className="flex flex-col gap-1 text-xs text-muted-foreground"
          htmlFor={`${id}-e`}
        >
          {labels.email}
          <input
            id={`${id}-e`}
            name="email"
            type="email"
            autoComplete="email"
            className={input}
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy} className="self-start">
        <SearchIcon />
        {labels.lookup}
      </Button>
    </form>
  )
}
