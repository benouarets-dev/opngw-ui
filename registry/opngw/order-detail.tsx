"use client"

import {
  ExternalLinkIcon,
  MailIcon,
  PackageIcon,
  PhoneIcon,
  PrinterIcon,
  ReceiptIcon,
  TruckIcon,
  Undo2Icon,
} from "lucide-react"
import * as React from "react"

import {
  formatDateTime,
  formatMoney,
  type MoneyFormat,
  pluralLabel,
} from "@/components/opngw/commerce-format"
import { MoneyInput } from "@/components/opngw/money-input"
import {
  type Address,
  FULFILLMENT_STATUS_LABELS,
  FulfillmentBadge,
  fulfillmentStatus,
  type Fulfillment,
  type Order,
  type OrderEvent,
  type OrderLine,
  orderTotals,
  PAYMENT_STATUS_LABELS,
  PaymentBadge,
  type PaymentStatus,
  type Refund,
} from "@/components/opngw/order-list"
import { StatusBadge } from "@/components/opngw/status-badge"
import { TagInput } from "@/components/opngw/tag-input"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** A new fulfilment as `onFulfill` reports it. */
export interface FulfillInput {
  lines: { lineId: string; quantity: number }[]
  carrier: string
  trackingNumber?: string
  notifyCustomer: boolean
}

/** A new refund as `onRefund` reports it. */
export interface RefundInput {
  lines: { lineId: string; quantity: number; restock: boolean }[]
  shipping: number
  amount: number
  reason?: string
  notifyCustomer: boolean
}

/** The texts of the order detail. */
export interface OrderDetailLabels {
  back: string
  printPackingSlip: string
  printLabel: string
  refund: string
  unfulfilled: string
  fulfilled: string
  fulfillItems: string
  fulfillTitle: string
  fulfillDescription: string
  quantity: string
  /** `{count}` of `{total}`. */
  ofTotal: string
  carrier: string
  trackingNumber: string
  notifyCustomer: string
  notifyRefund: string
  createFulfillment: string
  /** `createFulfillment` when the count is singular. */
  createFulfillmentOne?: string
  cancel: string
  track: string
  inTransit: string
  delivered: string
  labelPrinted: string
  paymentTitle: string
  subtotal: string
  discount: string
  shipping: string
  tax: string
  taxIncluded: string
  total: string
  paidByCustomer: string
  refunded: string
  netPayment: string
  refundTitle: string
  refundDescription: string
  restock: string
  refundShipping: string
  reason: string
  /** Refund `{amount}`. */
  refundAction: string
  refundable: string
  refundedBadge: string
  timeline: string
  commentPlaceholder: string
  post: string
  notes: string
  noNotes: string
  editNote: string
  saveNote: string
  customer: string
  /** `{count}` orders. */
  ordersCount: string
  /** `ordersCount` when the count is singular. */
  ordersCountOne?: string
  contact: string
  shippingAddress: string
  billingAddress: string
  sameAsShipping: string
  tags: string
  payments: Record<PaymentStatus, string>
  fulfillments: typeof FULFILLMENT_STATUS_LABELS
  /** Timeline texts; `{n}`, `{carrier}`, `{amount}` are replaced. */
  eventFulfilled: string
  /** `eventFulfilled` when the count is singular. */
  eventFulfilledOne?: string
  eventRefunded: string
  eventRestocked: string
  /** `eventRestocked` when the count is singular. */
  eventRestockedOne?: string
}

export const ORDER_DETAIL_LABELS: OrderDetailLabels = {
  back: "Orders",
  printPackingSlip: "Packing slip",
  printLabel: "Shipping label",
  refund: "Refund",
  unfulfilled: "Unfulfilled",
  fulfilled: "Fulfilled",
  fulfillItems: "Fulfill items",
  fulfillTitle: "Fulfill items",
  fulfillDescription: "Choose how many units ship now and add tracking.",
  quantity: "Quantity",
  ofTotal: "{count} of {total}",
  carrier: "Carrier",
  trackingNumber: "Tracking number",
  notifyCustomer: "Send a shipping notice to the customer",
  notifyRefund: "Send a refund notice to the customer",
  createFulfillment: "Fulfill {n} items",
  createFulfillmentOne: "Fulfill {n} item",
  cancel: "Cancel",
  track: "Track",
  inTransit: "In transit",
  delivered: "Delivered",
  labelPrinted: "Label printed",
  paymentTitle: "Payment",
  subtotal: "Subtotal",
  discount: "Discount",
  shipping: "Shipping",
  tax: "Tax",
  taxIncluded: "Tax (included)",
  total: "Total",
  paidByCustomer: "Paid by customer",
  refunded: "Refunded",
  netPayment: "Net payment",
  refundTitle: "Refund",
  refundDescription:
    "Choose units, restock them and refund shipping. The amount goes back to the original payment method.",
  restock: "Restock",
  refundShipping: "Refund shipping",
  reason: "Reason (only visible to staff)",
  refundAction: "Refund {amount}",
  refundable: "Refundable",
  refundedBadge: "Refunded",
  timeline: "Timeline",
  commentPlaceholder: "Leave a comment…",
  post: "Post",
  notes: "Notes",
  noNotes: "No notes from the customer.",
  editNote: "Edit",
  saveNote: "Save",
  customer: "Customer",
  ordersCount: "{count} orders",
  ordersCountOne: "{count} order",
  contact: "Contact",
  shippingAddress: "Shipping address",
  billingAddress: "Billing address",
  sameAsShipping: "Same as shipping address",
  tags: "Tags",
  payments: PAYMENT_STATUS_LABELS,
  fulfillments: FULFILLMENT_STATUS_LABELS,
  eventFulfilled: "{n} items fulfilled with {carrier}.",
  eventFulfilledOne: "{n} item fulfilled with {carrier}.",
  eventRefunded: "Refunded {amount}.",
  eventRestocked: "{n} items restocked.",
  eventRestockedOne: "{n} item restocked.",
}

const remaining = (line: OrderLine) =>
  Math.max(0, line.quantity - line.refunded - line.fulfilled)
const refundableUnits = (line: OrderLine) => line.quantity - line.refunded

/** A postal address as lines of text. */
export function AddressLines({ address }: { address: Address }) {
  return (
    <address className="text-sm not-italic">
      {address.name}
      <br />
      {address.company && (
        <>
          {address.company}
          <br />
        </>
      )}
      {address.line1}
      <br />
      {address.line2 && (
        <>
          {address.line2}
          <br />
        </>
      )}
      {address.postalCode} {address.city}
      {address.region ? `, ${address.region}` : ""}
      <br />
      {address.country}
    </address>
  )
}

/**
 * One order in the admin (Shopify Admin style): number with payment and fulfilment chips, the
 * unfulfilled and fulfilled items, partial fulfilment with carrier, tracking number and
 * customer notice, the payment summary (subtotal, discounts, shipping, tax, refunds, net), a
 * refund dialog per item with restock and shipping, packing slip and label as callbacks, the
 * timeline with staff comments, notes, the customer card, addresses and tags. Keeps its own copy
 * of the order seeded from `order`; every change is reported through its callback.
 */
export function OrderDetail({
  order: initial,
  carriers = ["DHL", "UPS", "FedEx", "USPS", "Royal Mail", "Other"],
  onFulfill,
  onRefund,
  onPrintPackingSlip,
  onPrintLabel,
  onComment,
  onNoteChange,
  onTagsChange,
  onBack,
  trackingUrl = (carrier, number) =>
    `https://track.example/${encodeURIComponent(carrier)}/${encodeURIComponent(number)}`,
  customerHref,
  linkAs: LinkAs = "a",
  user = "You",
  now = () => new Date().toISOString(),
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: MoneyFormat & {
  order: Order
  carriers?: string[]
  onFulfill?: (input: FulfillInput) => void
  onRefund?: (input: RefundInput) => void
  onPrintPackingSlip?: (order: Order) => void
  onPrintLabel?: (order: Order, fulfillment?: Fulfillment) => void
  onComment?: (text: string) => void
  onNoteChange?: (note: string) => void
  onTagsChange?: (tags: string[]) => void
  onBack?: () => void
  /** The tracking link of a carrier and number. */
  trackingUrl?: (carrier: string, number: string) => string
  customerHref?: string
  linkAs?: React.ElementType
  /** The name on new comments. */
  user?: string
  now?: () => string
  labels?: Partial<OrderDetailLabels>
  className?: string
}) {
  const labels = { ...ORDER_DETAIL_LABELS, ...custom }
  const [order, setOrder] = React.useState(initial)
  const [fulfillOpen, setFulfillOpen] = React.useState(false)
  const [refundOpen, setRefundOpen] = React.useState(false)
  const [comment, setComment] = React.useState("")
  const [editingNote, setEditingNote] = React.useState(false)
  const seq = React.useRef(1)
  const money = { locale, currency }
  const fmt = (cents: number) => formatMoney(cents, money)
  const totals = orderTotals(order)
  const status = fulfillmentStatus(order)
  const open = order.lines.filter((l) => remaining(l) > 0)
  const event = (
    text: string,
    extra: Partial<OrderEvent> = {}
  ): OrderEvent => ({
    id: `ev-new-${seq.current++}`,
    at: now(),
    text,
    ...extra,
  })

  function fulfill(input: FulfillInput) {
    const count = input.lines.reduce((s, l) => s + l.quantity, 0)
    const fulfillment: Fulfillment = {
      id: `ful-new-${seq.current++}`,
      createdAt: now(),
      carrier: input.carrier,
      trackingNumber: input.trackingNumber,
      trackingUrl: input.trackingNumber
        ? trackingUrl(input.carrier, input.trackingNumber)
        : undefined,
      status: "in_transit",
      lines: input.lines,
    }
    setOrder((o) => ({
      ...o,
      lines: o.lines.map((l) => {
        const q = input.lines.find((x) => x.lineId === l.id)?.quantity ?? 0
        return { ...l, fulfilled: l.fulfilled + q }
      }),
      fulfillments: [...(o.fulfillments ?? []), fulfillment],
      timeline: [
        event(
          pluralLabel(
            count,
            labels.eventFulfilled,
            labels.eventFulfilledOne,
            locale
          )
            .replace("{n}", String(count))
            .replace("{carrier}", input.carrier)
        ),
        ...(o.timeline ?? []),
      ],
    }))
    onFulfill?.(input)
  }

  function refund(input: RefundInput) {
    const restocked = input.lines
      .filter((l) => l.restock)
      .reduce((s, l) => s + l.quantity, 0)
    const record: Refund = {
      id: `ref-new-${seq.current++}`,
      createdAt: now(),
      amount: input.amount,
      shipping: input.shipping,
      reason: input.reason,
      lines: input.lines,
    }
    setOrder((o) => {
      const refundedTotal =
        (o.refunds ?? []).reduce((s, r) => s + r.amount, 0) + input.amount
      return {
        ...o,
        payment:
          refundedTotal >= orderTotals(o).total
            ? "refunded"
            : "partially_refunded",
        lines: o.lines.map((l) => {
          const q = input.lines.find((x) => x.lineId === l.id)?.quantity ?? 0
          // Refunded units that were not shipped yet leave the fulfilment queue.
          return { ...l, refunded: l.refunded + q }
        }),
        refunds: [...(o.refunds ?? []), record],
        timeline: [
          ...(restocked > 0
            ? [
                event(
                  pluralLabel(
                    restocked,
                    labels.eventRestocked,
                    labels.eventRestockedOne,
                    locale
                  ).replace("{n}", String(restocked))
                ),
              ]
            : []),
          event(labels.eventRefunded.replace("{amount}", fmt(input.amount))),
          ...(o.timeline ?? []),
        ],
      }
    })
    onRefund?.(input)
  }

  const lineRow = (
    line: OrderLine,
    quantity: number,
    extra?: React.ReactNode
  ) => (
    <li key={line.id} className="flex items-center gap-3 py-3">
      <div className="relative size-12 shrink-0 overflow-hidden rounded-md border bg-muted">
        {line.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={line.imageUrl} alt="" className="size-full object-cover" />
        )}
        <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-foreground text-[0.65rem] font-medium text-background tabular-nums">
          {quantity}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{line.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {[line.variant, line.sku].filter(Boolean).join(" · ")}
        </p>
        {extra}
      </div>
      <span className="text-sm text-muted-foreground tabular-nums">
        {fmt(line.price)} × {quantity}
      </span>
      <span className="w-20 text-right text-sm tabular-nums">
        {fmt(line.price * quantity)}
      </span>
    </li>
  )

  const row = (
    label: React.ReactNode,
    value: React.ReactNode,
    strong = false,
    muted = false
  ) => (
    <div
      className={cn(
        "flex justify-between gap-4 text-sm",
        strong && "font-semibold",
        muted && "text-muted-foreground"
      )}
    >
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )

  return (
    <div
      data-slot="order-detail"
      className={cn("@container/order flex flex-col gap-4", className)}
    >
      <header className="flex flex-wrap items-center gap-2">
        {onBack && (
          <Button variant="ghost" size="sm" onClick={onBack}>
            ← {labels.back}
          </Button>
        )}
        <h2 className="text-xl font-semibold">{order.number}</h2>
        <PaymentBadge status={order.payment} labels={labels.payments} />
        <FulfillmentBadge status={status} labels={labels.fulfillments} />
        {order.archived && <Badge variant="secondary">Archived</Badge>}
        <p className="w-full text-sm text-muted-foreground sm:order-last">
          {formatDateTime(order.createdAt, locale)}
          {order.channel ? ` · ${order.channel}` : ""}
        </p>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          {onPrintPackingSlip && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPrintPackingSlip(order)}
            >
              <PrinterIcon /> {labels.printPackingSlip}
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            disabled={
              totals.refunded >= totals.total || order.payment === "pending"
            }
            onClick={() => setRefundOpen(true)}
          >
            <Undo2Icon /> {labels.refund}
          </Button>
        </div>
      </header>

      <div className="grid gap-4 @3xl/order:grid-cols-[1fr_18rem]">
        <div className="flex min-w-0 flex-col gap-4">
          {open.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <StatusBadge tone="warning">{labels.unfulfilled}</StatusBadge>
                  <span className="text-sm font-normal text-muted-foreground">
                    {open.reduce((s, l) => s + remaining(l), 0)}
                  </span>
                </CardTitle>
                {order.shipping.method && (
                  <p className="text-sm text-muted-foreground">
                    {order.shipping.method}
                  </p>
                )}
              </CardHeader>
              <CardContent>
                <ul className="divide-y">
                  {open.map((l) => lineRow(l, remaining(l)))}
                </ul>
              </CardContent>
              <CardFooter className="justify-end gap-2">
                {onPrintLabel && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPrintLabel(order)}
                  >
                    <PrinterIcon /> {labels.printLabel}
                  </Button>
                )}
                <Button size="sm" onClick={() => setFulfillOpen(true)}>
                  <PackageIcon /> {labels.fulfillItems}
                </Button>
              </CardFooter>
            </Card>
          )}

          {(order.fulfillments ?? []).map((f, index) => (
            <Card key={f.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <StatusBadge tone="success">{labels.fulfilled}</StatusBadge>
                  <span className="text-sm font-normal text-muted-foreground">
                    #{index + 1}
                  </span>
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {formatDateTime(f.createdAt, locale)}
                </p>
                <CardAction>
                  <StatusBadge
                    tone={f.status === "delivered" ? "success" : "info"}
                    pulse={f.status === "in_transit"}
                  >
                    {f.status === "delivered"
                      ? labels.delivered
                      : f.status === "label_printed"
                        ? labels.labelPrinted
                        : labels.inTransit}
                  </StatusBadge>
                </CardAction>
              </CardHeader>
              <CardContent>
                <ul className="divide-y">
                  {f.lines.map((fl) => {
                    const line = order.lines.find((l) => l.id === fl.lineId)
                    return line ? lineRow(line, fl.quantity) : null
                  })}
                </ul>
                <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-muted/50 p-3 text-sm">
                  <TruckIcon
                    aria-hidden
                    className="size-4 text-muted-foreground"
                  />
                  <span className="font-medium">{f.carrier}</span>
                  {f.trackingNumber && (
                    <span className="font-mono text-xs">
                      {f.trackingNumber}
                    </span>
                  )}
                  {f.trackingUrl && (
                    <a
                      href={f.trackingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-auto inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      {labels.track} <ExternalLinkIcon className="size-3.5" />
                    </a>
                  )}
                  {onPrintLabel && (
                    <Button
                      variant="ghost"
                      size="xs"
                      className={cn(!f.trackingUrl && "ml-auto")}
                      onClick={() => onPrintLabel(order, f)}
                    >
                      <PrinterIcon /> {labels.printLabel}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {order.lines.some((l) => l.refunded > 0) && (
            <Card>
              <CardHeader>
                <CardTitle>
                  <StatusBadge tone="neutral">
                    {labels.refundedBadge}
                  </StatusBadge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="divide-y">
                  {order.lines
                    .filter((l) => l.refunded > 0)
                    .map((l) => lineRow(l, l.refunded))}
                </ul>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ReceiptIcon aria-hidden className="size-4" />
                {labels.paymentTitle}
                <PaymentBadge status={order.payment} labels={labels.payments} />
              </CardTitle>
              {order.paymentMethod && (
                <p className="text-sm text-muted-foreground">
                  {order.paymentMethod}
                </p>
              )}
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col gap-2">
                {row(labels.subtotal, fmt(totals.subtotal))}
                {(order.discounts ?? []).map((d, i) => (
                  <React.Fragment key={`${d.code}-${i}`}>
                    {row(
                      <>
                        {labels.discount}{" "}
                        <Badge variant="outline" className="font-mono">
                          {d.code}
                        </Badge>
                      </>,
                      `−${fmt(d.amount)}`
                    )}
                  </React.Fragment>
                ))}
                {row(
                  `${labels.shipping} · ${order.shipping.method}`,
                  fmt(order.shipping.price)
                )}
                {row(
                  order.taxIncluded ? labels.taxIncluded : labels.tax,
                  fmt(order.tax),
                  false,
                  order.taxIncluded
                )}
                {row(labels.total, fmt(totals.total), true)}
                <Separator />
                {row(
                  labels.paidByCustomer,
                  order.payment === "pending" ? fmt(0) : fmt(totals.total)
                )}
                {totals.refunded > 0 && (
                  <>
                    {(order.refunds ?? []).map((r, i) => (
                      <React.Fragment key={i}>
                        {row(
                          <>
                            {labels.refunded}
                            {r.reason && (
                              <span className="ml-1 text-xs text-muted-foreground">
                                ({r.reason})
                              </span>
                            )}
                          </>,
                          `−${fmt(r.amount)}`,
                          false,
                          true
                        )}
                      </React.Fragment>
                    ))}
                    {row(labels.netPayment, fmt(totals.net), true)}
                  </>
                )}
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{labels.timeline}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  const text = comment.trim()
                  if (!text) return
                  setOrder((o) => ({
                    ...o,
                    timeline: [
                      event(text, { by: user, comment: true }),
                      ...(o.timeline ?? []),
                    ],
                  }))
                  onComment?.(text)
                  setComment("")
                }}
              >
                <UserAvatar name={user} email={user} className="size-7" />
                <Input
                  aria-label={labels.commentPlaceholder}
                  placeholder={labels.commentPlaceholder}
                  value={comment}
                  onChange={(e) => setComment(e.currentTarget.value)}
                />
                <Button type="submit" size="sm" disabled={!comment.trim()}>
                  {labels.post}
                </Button>
              </form>
              <ol className="relative flex flex-col gap-3 border-l pl-4">
                {(order.timeline ?? []).map((e) => (
                  <li key={e.id} className="relative text-sm">
                    <span
                      aria-hidden
                      className={cn(
                        "absolute top-1.5 -left-[1.3rem] size-2 rounded-full ring-4 ring-card",
                        e.comment ? "bg-primary" : "bg-muted-foreground/50"
                      )}
                    />
                    <p
                      className={cn(e.comment && "rounded-lg bg-muted/60 p-2")}
                    >
                      {e.by && e.comment && (
                        <span className="mr-1 font-medium">{e.by}:</span>
                      )}
                      {e.text}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(e.at, locale)}
                    </p>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>

        <aside className="flex flex-col gap-4">
          <Card size="sm">
            <CardHeader>
              <CardTitle>{labels.notes}</CardTitle>
              <CardAction>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setEditingNote(!editingNote)}
                >
                  {labels.editNote}
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              {editingNote ? (
                <form
                  className="flex flex-col gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const note = String(
                      new FormData(e.currentTarget).get("note") ?? ""
                    )
                    setOrder((o) => ({ ...o, note }))
                    onNoteChange?.(note)
                    setEditingNote(false)
                  }}
                >
                  <Textarea
                    name="note"
                    aria-label={labels.notes}
                    defaultValue={order.note}
                    rows={3}
                  />
                  <Button type="submit" size="sm" className="self-end">
                    {labels.saveNote}
                  </Button>
                </form>
              ) : (
                <p
                  className={cn(
                    "text-sm whitespace-pre-line",
                    !order.note && "text-muted-foreground"
                  )}
                >
                  {order.note || labels.noNotes}
                </p>
              )}
            </CardContent>
          </Card>

          <Card size="sm">
            <CardHeader>
              <CardTitle>{labels.customer}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <div className="flex items-center gap-2">
                <UserAvatar
                  name={order.customer.name}
                  email={order.customer.email}
                />
                <div className="min-w-0">
                  {customerHref ? (
                    <LinkAs
                      href={customerHref}
                      className="font-medium text-primary hover:underline"
                    >
                      {order.customer.name}
                    </LinkAs>
                  ) : (
                    <p className="font-medium">{order.customer.name}</p>
                  )}
                  {order.customer.ordersCount !== undefined && (
                    <p className="text-xs text-muted-foreground">
                      {pluralLabel(
                        order.customer.ordersCount,
                        labels.ordersCount,
                        labels.ordersCountOne,
                        locale
                      ).replace("{count}", String(order.customer.ordersCount))}
                    </p>
                  )}
                </div>
              </div>
              <div>
                <p className="mb-1 text-xs font-medium text-muted-foreground">
                  {labels.contact}
                </p>
                <a
                  href={`mailto:${order.customer.email}`}
                  className="flex items-center gap-1.5 break-all text-primary hover:underline"
                >
                  <MailIcon aria-hidden className="size-3.5 shrink-0" />
                  {order.customer.email}
                </a>
                {order.customer.phone && (
                  <p className="flex items-center gap-1.5">
                    <PhoneIcon
                      aria-hidden
                      className="size-3.5 text-muted-foreground"
                    />
                    {order.customer.phone}
                  </p>
                )}
              </div>
              {order.shippingAddress && (
                <div>
                  <p className="mb-1 text-xs font-medium text-muted-foreground">
                    {labels.shippingAddress}
                  </p>
                  <AddressLines address={order.shippingAddress} />
                </div>
              )}
              <div>
                <p className="mb-1 text-xs font-medium text-muted-foreground">
                  {labels.billingAddress}
                </p>
                {order.billingAddress ? (
                  <AddressLines address={order.billingAddress} />
                ) : (
                  <p className="text-muted-foreground">
                    {labels.sameAsShipping}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card size="sm">
            <CardHeader>
              <CardTitle>{labels.tags}</CardTitle>
            </CardHeader>
            <CardContent>
              <TagInput
                label={labels.tags}
                defaultValue={order.tags}
                onChange={(tags) => {
                  setOrder((o) => ({ ...o, tags }))
                  onTagsChange?.(tags)
                }}
              />
            </CardContent>
          </Card>
        </aside>
      </div>

      <Dialog open={fulfillOpen} onOpenChange={setFulfillOpen}>
        <DialogContent className="sm:max-w-lg">
          {fulfillOpen && (
            <FulfillForm
              lines={open}
              carriers={carriers}
              labels={labels}
              onCancel={() => setFulfillOpen(false)}
              onSubmit={(input) => {
                fulfill(input)
                setFulfillOpen(false)
              }}
            />
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
        <DialogContent className="sm:max-w-lg">
          {refundOpen && (
            <RefundForm
              order={order}
              money={money}
              labels={labels}
              onCancel={() => setRefundOpen(false)}
              onSubmit={(input) => {
                refund(input)
                setRefundOpen(false)
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function QuantityCell({
  value,
  max,
  onChange,
  label,
}: {
  value: number
  max: number
  onChange: (value: number) => void
  label: string
}) {
  return (
    <Input
      type="number"
      min={0}
      max={max}
      aria-label={label}
      value={value}
      onChange={(e) =>
        onChange(Math.min(max, Math.max(0, Number(e.currentTarget.value) || 0)))
      }
      className="h-7 w-16 tabular-nums"
    />
  )
}

function FulfillForm({
  lines,
  carriers,
  labels,
  onCancel,
  onSubmit,
}: {
  lines: OrderLine[]
  carriers: string[]
  labels: OrderDetailLabels
  onCancel: () => void
  onSubmit: (input: FulfillInput) => void
}) {
  const [qty, setQty] = React.useState<Record<string, number>>(
    Object.fromEntries(lines.map((l) => [l.id, remaining(l)]))
  )
  const [carrier, setCarrier] = React.useState(carriers[0] ?? "")
  const [tracking, setTracking] = React.useState("")
  const [notify, setNotify] = React.useState(true)
  const id = React.useId()
  const count = Object.values(qty).reduce((s, n) => s + n, 0)
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (count === 0) return
        onSubmit({
          lines: Object.entries(qty)
            .filter(([, q]) => q > 0)
            .map(([lineId, quantity]) => ({ lineId, quantity })),
          carrier,
          trackingNumber: tracking.trim() || undefined,
          notifyCustomer: notify,
        })
      }}
    >
      <DialogHeader>
        <DialogTitle>{labels.fulfillTitle}</DialogTitle>
        <DialogDescription>{labels.fulfillDescription}</DialogDescription>
      </DialogHeader>
      <ul className="divide-y rounded-lg border">
        {lines.map((l) => (
          <li key={l.id} className="flex items-center gap-3 px-3 py-2 text-sm">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{l.name}</p>
              <p className="text-xs text-muted-foreground">{l.variant}</p>
            </div>
            <QuantityCell
              label={`${labels.quantity}: ${l.name}`}
              value={qty[l.id] ?? 0}
              max={remaining(l)}
              onChange={(v) => setQty({ ...qty, [l.id]: v })}
            />
            <span className="w-14 text-xs text-muted-foreground tabular-nums">
              / {remaining(l)}
            </span>
          </li>
        ))}
      </ul>
      <FieldGroup className="grid gap-3 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor={`${id}-carrier`}>{labels.carrier}</FieldLabel>
          <NativeSelect
            id={`${id}-carrier`}
            className="w-full"
            value={carrier}
            onChange={(e) => setCarrier(e.currentTarget.value)}
          >
            {carriers.map((c) => (
              <NativeSelectOption key={c} value={c}>
                {c}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-tracking`}>
            {labels.trackingNumber}
          </FieldLabel>
          <Input
            id={`${id}-tracking`}
            className="font-mono"
            value={tracking}
            onChange={(e) => setTracking(e.currentTarget.value)}
          />
        </Field>
      </FieldGroup>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox checked={notify} onCheckedChange={(c) => setNotify(!!c)} />
        {labels.notifyCustomer}
      </label>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button type="submit" disabled={count === 0}>
          {pluralLabel(
            count,
            labels.createFulfillment,
            labels.createFulfillmentOne
          ).replace("{n}", String(count))}
        </Button>
      </DialogFooter>
    </form>
  )
}

function RefundForm({
  order,
  money,
  labels,
  onCancel,
  onSubmit,
}: {
  order: Order
  money: MoneyFormat
  labels: OrderDetailLabels
  onCancel: () => void
  onSubmit: (input: RefundInput) => void
}) {
  const lines = order.lines.filter((l) => refundableUnits(l) > 0)
  const totals = orderTotals(order)
  const refundedShipping = (order.refunds ?? []).reduce(
    (s, r) => s + r.shipping,
    0
  )
  const shippingLeft = Math.max(0, order.shipping.price - refundedShipping)
  const [qty, setQty] = React.useState<Record<string, number>>({})
  const [restock, setRestock] = React.useState<Record<string, boolean>>({})
  const [shipping, setShipping] = React.useState<number | null>(0)
  const [reason, setReason] = React.useState("")
  const [notify, setNotify] = React.useState(true)
  const [override, setOverride] = React.useState<number | null>(null)
  const id = React.useId()
  const discountShare =
    totals.subtotal > 0 ? totals.discount / totals.subtotal : 0
  const items = lines.reduce(
    (s, l) => s + Math.round(l.price * (1 - discountShare)) * (qty[l.id] ?? 0),
    0
  )
  const refundable = totals.total - totals.refunded
  const computed = Math.min(refundable, items + (shipping ?? 0))
  const amount = Math.min(refundable, override ?? computed)
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (amount <= 0) return
        onSubmit({
          lines: Object.entries(qty)
            .filter(([, q]) => q > 0)
            .map(([lineId, quantity]) => ({
              lineId,
              quantity,
              restock: restock[lineId] ?? true,
            })),
          shipping: shipping ?? 0,
          amount,
          reason: reason.trim() || undefined,
          notifyCustomer: notify,
        })
      }}
    >
      <DialogHeader>
        <DialogTitle>
          {labels.refundTitle} {order.number}
        </DialogTitle>
        <DialogDescription>{labels.refundDescription}</DialogDescription>
      </DialogHeader>
      <ul className="divide-y rounded-lg border">
        {lines.map((l) => (
          <li
            key={l.id}
            className="flex flex-wrap items-center gap-3 px-3 py-2 text-sm"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{l.name}</p>
              <p className="text-xs text-muted-foreground">
                {l.variant} · {formatMoney(l.price, money)}
              </p>
            </div>
            <QuantityCell
              label={`${labels.quantity}: ${l.name}`}
              value={qty[l.id] ?? 0}
              max={refundableUnits(l)}
              onChange={(v) => {
                setQty({ ...qty, [l.id]: v })
                setOverride(null)
              }}
            />
            <span className="w-10 text-xs text-muted-foreground tabular-nums">
              / {refundableUnits(l)}
            </span>
            <label className="flex items-center gap-1.5 text-xs">
              <Checkbox
                checked={restock[l.id] ?? true}
                disabled={(qty[l.id] ?? 0) === 0}
                onCheckedChange={(c) => setRestock({ ...restock, [l.id]: !!c })}
              />
              {labels.restock}
            </label>
          </li>
        ))}
      </ul>
      <FieldGroup className="grid gap-3 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor={`${id}-ship`}>
            {labels.refundShipping} ({formatMoney(shippingLeft, money)})
          </FieldLabel>
          <MoneyInput
            id={`${id}-ship`}
            value={shipping}
            min={0}
            onValueChange={(v) => {
              setShipping(v === null ? 0 : Math.min(shippingLeft, v))
              setOverride(null)
            }}
            {...money}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-amount`}>
            {labels.refundable} ({formatMoney(refundable, money)})
          </FieldLabel>
          <MoneyInput
            id={`${id}-amount`}
            value={amount}
            min={0}
            onValueChange={(v) => setOverride(v)}
            {...money}
          />
        </Field>
      </FieldGroup>
      <Field>
        <FieldLabel htmlFor={`${id}-reason`}>{labels.reason}</FieldLabel>
        <Input
          id={`${id}-reason`}
          value={reason}
          onChange={(e) => setReason(e.currentTarget.value)}
        />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox checked={notify} onCheckedChange={(c) => setNotify(!!c)} />
        {labels.notifyRefund}
      </label>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button type="submit" disabled={amount <= 0}>
          {labels.refundAction.replace("{amount}", formatMoney(amount, money))}
        </Button>
      </DialogFooter>
    </form>
  )
}
