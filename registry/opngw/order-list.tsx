"use client"

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PackageCheckIcon,
  PrinterIcon,
  SearchIcon,
  TagIcon,
} from "lucide-react"
import * as React from "react"

import {
  formatDateTime,
  formatMoney,
  formatNumber,
  type MoneyFormat,
  pluralLabel,
} from "@/components/opngw/commerce-format"
import { StatusBadge, type Tone } from "@/components/opngw/status-badge"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

export type PaymentStatus =
  | "paid"
  | "pending"
  | "authorized"
  | "partially_refunded"
  | "refunded"
  | "voided"

export type FulfillmentStatus = "unfulfilled" | "partial" | "fulfilled"

/** A postal address. */
export interface Address {
  name: string
  company?: string
  line1: string
  line2?: string
  postalCode: string
  city: string
  region?: string
  country: string
  phone?: string
}

/** One line of an order; money in cents. */
export interface OrderLine {
  id: string
  name: string
  variant?: string
  sku?: string
  imageUrl?: string
  /** Price of one unit, in cents. */
  price: number
  quantity: number
  /** Units already fulfilled. */
  fulfilled: number
  /** Units already refunded. */
  refunded: number
}

/** A shipment of some of an order's units. */
export interface Fulfillment {
  id: string
  createdAt: string
  carrier: string
  trackingNumber?: string
  trackingUrl?: string
  status: "in_transit" | "delivered" | "label_printed"
  lines: { lineId: string; quantity: number }[]
}

/** A refund of units, shipping or an amount; money in cents. */
export interface Refund {
  id: string
  createdAt: string
  amount: number
  shipping: number
  reason?: string
  lines: { lineId: string; quantity: number; restock: boolean }[]
}

/** One entry of an order's timeline. */
export interface OrderEvent {
  id: string
  at: string
  text: string
  by?: string
  /** A staff comment rather than a system event. */
  comment?: boolean
}

/** An order as the order list and order detail show it; money in cents. */
export interface Order {
  id: string
  /** e.g. `#1042`. */
  number: string
  createdAt: string
  customer: {
    id?: string
    name: string
    email: string
    phone?: string
    ordersCount?: number
  }
  /** e.g. Online store, POS, Marketplace. */
  channel?: string
  lines: OrderLine[]
  shipping: { method: string; price: number }
  discounts?: { code: string; amount: number }[]
  /** Tax in cents; with `taxIncluded` it is part of the prices. */
  tax: number
  taxIncluded?: boolean
  payment: PaymentStatus
  /** e.g. "Visa •••• 4242". */
  paymentMethod?: string
  fulfillments?: Fulfillment[]
  refunds?: Refund[]
  shippingAddress?: Address
  billingAddress?: Address
  note?: string
  tags?: string[]
  timeline?: OrderEvent[]
  archived?: boolean
}

/** The texts of the order status badges. */
export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  paid: "Paid",
  pending: "Payment pending",
  authorized: "Authorized",
  partially_refunded: "Partially refunded",
  refunded: "Refunded",
  voided: "Voided",
}

export const FULFILLMENT_STATUS_LABELS: Record<FulfillmentStatus, string> = {
  unfulfilled: "Unfulfilled",
  partial: "Partially fulfilled",
  fulfilled: "Fulfilled",
}

const PAYMENT_TONE: Record<PaymentStatus, Tone> = {
  paid: "success",
  pending: "warning",
  authorized: "info",
  partially_refunded: "neutral",
  refunded: "neutral",
  voided: "danger",
}

const FULFILLMENT_TONE: Record<FulfillmentStatus, Tone> = {
  unfulfilled: "warning",
  partial: "info",
  fulfilled: "success",
}

/** Whether all, some or none of an order's (not refunded) units are fulfilled. */
export function fulfillmentStatus(order: Order): FulfillmentStatus {
  const due = order.lines.reduce(
    (sum, l) => sum + Math.max(0, l.quantity - l.refunded),
    0
  )
  const done = order.lines.reduce((sum, l) => sum + l.fulfilled, 0)
  if (done === 0) return "unfulfilled"
  return done >= due ? "fulfilled" : "partial"
}

/** The money of an order in cents: subtotal, discount, shipping, tax, total, refunded, net. */
export function orderTotals(order: Order) {
  const subtotal = order.lines.reduce((s, l) => s + l.price * l.quantity, 0)
  const discount = (order.discounts ?? []).reduce((s, d) => s + d.amount, 0)
  const total =
    subtotal -
    discount +
    order.shipping.price +
    (order.taxIncluded ? 0 : order.tax)
  const refunded = (order.refunds ?? []).reduce((s, r) => s + r.amount, 0)
  const items = order.lines.reduce((s, l) => s + l.quantity, 0)
  return { subtotal, discount, total, refunded, net: total - refunded, items }
}

/** The payment state of an order as a coloured chip. */
export function PaymentBadge({
  status,
  labels: custom,
}: {
  status: PaymentStatus
  labels?: Partial<Record<PaymentStatus, string>>
}) {
  const labels = { ...PAYMENT_STATUS_LABELS, ...custom }
  return <StatusBadge tone={PAYMENT_TONE[status]}>{labels[status]}</StatusBadge>
}

/** The fulfilment state of an order as a coloured chip. */
export function FulfillmentBadge({
  status,
  labels: custom,
}: {
  status: FulfillmentStatus
  labels?: Partial<Record<FulfillmentStatus, string>>
}) {
  const labels = { ...FULFILLMENT_STATUS_LABELS, ...custom }
  return (
    <StatusBadge tone={FULFILLMENT_TONE[status]}>{labels[status]}</StatusBadge>
  )
}

export type OrderView = "all" | "unfulfilled" | "unpaid" | "open" | "archived"
export type OrderBulkAction = "fulfill" | "packing-slips" | "archive" | "tag"

/** The texts of the order list. */
export interface OrderListLabels {
  views: Record<OrderView, string>
  search: string
  order: string
  date: string
  customer: string
  channel: string
  total: string
  payment: string
  fulfillment: string
  items: string
  /** `{count}` items. */
  itemsCount: string
  /** `itemsCount` when the count is singular. */
  itemsCountOne?: string
  selectAll: string
  selectOrder: string
  /** `{count}` selected. */
  selected: string
  bulk: Record<OrderBulkAction, string>
  empty: string
  previous: string
  next: string
  /** `{from}`–`{to}` of `{total}`. */
  range: string
  payments: Record<PaymentStatus, string>
  fulfillments: Record<FulfillmentStatus, string>
}

export const ORDER_LIST_LABELS: OrderListLabels = {
  views: {
    all: "All",
    unfulfilled: "Unfulfilled",
    unpaid: "Unpaid",
    open: "Open",
    archived: "Archived",
  },
  search: "Search orders, customers, SKUs",
  order: "Order",
  date: "Date",
  customer: "Customer",
  channel: "Channel",
  total: "Total",
  payment: "Payment",
  fulfillment: "Fulfillment",
  items: "Items",
  itemsCount: "{count} items",
  itemsCountOne: "{count} item",
  selectAll: "Select all orders on this page",
  selectOrder: "Select order {number}",
  selected: "{count} selected",
  bulk: {
    fulfill: "Mark as fulfilled",
    "packing-slips": "Print packing slips",
    archive: "Archive",
    tag: "Add tag",
  },
  empty: "No orders match this view.",
  previous: "Previous page",
  next: "Next page",
  range: "{from}–{to} of {total}",
  payments: PAYMENT_STATUS_LABELS,
  fulfillments: FULFILLMENT_STATUS_LABELS,
}

function matchesView(order: Order, view: OrderView) {
  if (view === "archived") return !!order.archived
  if (order.archived) return false
  if (view === "unfulfilled") return fulfillmentStatus(order) !== "fulfilled"
  if (view === "unpaid")
    return order.payment === "pending" || order.payment === "authorized"
  if (view === "open")
    return (
      fulfillmentStatus(order) !== "fulfilled" ||
      order.payment === "pending" ||
      order.payment === "authorized"
    )
  return true
}

/**
 * The orders of a shop (Shopify Admin style): saved views (all, unfulfilled, unpaid, open,
 * archived) with counts, search over number, customer, e-mail and SKU, payment and fulfilment
 * chips, channel, item count and tags, selection with bulk actions, and pages. `hrefFor` turns
 * a row into a link; `onOpen` handles a click instead. The view and page can be controlled
 * (e.g. from URL params) through `view`/`onViewChange` and `page`/`onPageChange`.
 */
export function OrderList({
  orders,
  view: viewProp,
  onViewChange,
  page: pageProp,
  onPageChange,
  pageSize = 10,
  selectedId,
  hrefFor,
  onOpen,
  onBulkAction,
  linkAs: LinkAs = "a",
  compact = false,
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: MoneyFormat & {
  orders: Order[]
  view?: OrderView
  onViewChange?: (view: OrderView) => void
  /** 1-based. */
  page?: number
  onPageChange?: (page: number) => void
  pageSize?: number
  /** The highlighted (open) order. */
  selectedId?: string
  hrefFor?: (order: Order) => string
  onOpen?: (order: Order) => void
  onBulkAction?: (action: OrderBulkAction, ids: string[]) => void
  linkAs?: React.ElementType
  /** Fewer columns, e.g. next to an order detail. */
  compact?: boolean
  labels?: Partial<OrderListLabels>
  className?: string
}) {
  const labels = { ...ORDER_LIST_LABELS, ...custom }
  const [innerView, setInnerView] = React.useState<OrderView>("all")
  const [innerPage, setInnerPage] = React.useState(1)
  const [query, setQuery] = React.useState("")
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const view = viewProp ?? innerView
  const page = pageProp ?? innerPage
  const money = { locale, currency }
  const setView = (next: OrderView) => {
    setInnerView(next)
    onViewChange?.(next)
    setPage(1)
    setSelected(new Set())
  }
  const setPage = (next: number) => {
    setInnerPage(next)
    onPageChange?.(next)
  }

  const q = query.trim().toLowerCase()
  const filtered = orders.filter(
    (o) =>
      matchesView(o, view) &&
      (!q ||
        o.number.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.email.toLowerCase().includes(q) ||
        o.lines.some((l) => l.sku?.toLowerCase().includes(q)) ||
        o.tags?.some((t) => t.toLowerCase().includes(q)))
  )
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pages)
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize)
  const allSelected = rows.length > 0 && rows.every((o) => selected.has(o.id))
  const views: OrderView[] = [
    "all",
    "unfulfilled",
    "unpaid",
    "open",
    "archived",
  ]
  const viewCount = (v: OrderView) =>
    orders.filter((o) => matchesView(o, v)).length
  const toggle = (id: string, checked: boolean) => {
    const next = new Set(selected)
    if (checked) next.add(id)
    else next.delete(id)
    setSelected(next)
  }
  const numberLink = (order: Order) => {
    const open = <span className="font-medium">{order.number}</span>
    const href = hrefFor?.(order)
    if (href)
      return (
        <LinkAs href={href} className="hover:underline">
          {open}
        </LinkAs>
      )
    if (onOpen)
      return (
        <button
          type="button"
          className="hover:underline"
          onClick={() => onOpen(order)}
        >
          {open}
        </button>
      )
    return open
  }
  const rowClick = (order: Order) =>
    onOpen && !hrefFor?.(order)
      ? (event: React.MouseEvent) => {
          if (
            (event.target as HTMLElement).closest(
              "button,a,input,[role=checkbox]"
            )
          )
            return
          onOpen(order)
        }
      : undefined
  const rowState = (order: Order) =>
    order.id === selectedId
      ? "open"
      : selected.has(order.id)
        ? "selected"
        : undefined

  return (
    <Card
      data-slot="order-list"
      className={cn("@container gap-0 py-0", className)}
    >
      <div className="flex gap-2 p-2 shadow-[inset_0_-1px_0_var(--color-border)] @xl:items-end @xl:py-0">
        <NativeSelect
          size="sm"
          aria-label={labels.order}
          value={view}
          onChange={(event) => setView(event.currentTarget.value as OrderView)}
          className="w-36 shrink-0 @xl:hidden"
        >
          {views.map((v) => {
            const count = viewCount(v)
            return (
              <NativeSelectOption key={v} value={v}>
                {`${labels.views[v]}${
                  v !== "all" && v !== "archived" && count > 0
                    ? ` (${formatNumber(count, locale)})`
                    : ""
                }`}
              </NativeSelectOption>
            )
          })}
        </NativeSelect>
        <UnderlineTabs
          value={view}
          onValueChange={setView}
          className="hidden min-w-0 @xl:flex"
        >
          <UnderlineTabsList aria-label={labels.order}>
            {views.map((v) => {
              const count = viewCount(v)
              return (
                <UnderlineTabsTrigger key={v} value={v}>
                  {labels.views[v]}
                  {v !== "all" && v !== "archived" && count > 0 && (
                    <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums">
                      {formatNumber(count, locale)}
                    </span>
                  )}
                </UnderlineTabsTrigger>
              )
            })}
          </UnderlineTabsList>
        </UnderlineTabs>
        <InputGroup className="h-7 min-w-0 flex-1 @xl:my-1 @xl:ml-auto @xl:w-64 @xl:flex-none">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label={labels.search}
            placeholder={labels.search}
            value={query}
            onChange={(event) => {
              setQuery(event.currentTarget.value)
              setPage(1)
            }}
          />
        </InputGroup>
      </div>
      {selected.size > 0 && onBulkAction && (
        <div
          role="toolbar"
          aria-label={labels.selected.replace("{count}", String(selected.size))}
          className="flex flex-wrap items-center gap-2 border-b bg-muted/50 px-3 py-2"
        >
          <Badge variant="secondary">
            {labels.selected.replace("{count}", String(selected.size))}
          </Badge>
          {(
            [
              ["fulfill", PackageCheckIcon],
              ["packing-slips", PrinterIcon],
              ["tag", TagIcon],
              ["archive", null],
            ] as const
          ).map(([action, Icon]) => (
            <Button
              key={action}
              size="sm"
              variant="outline"
              onClick={() => {
                onBulkAction(action, [...selected])
                setSelected(new Set())
              }}
            >
              {Icon && <Icon />} {labels.bulk[action]}
            </Button>
          ))}
        </div>
      )}
      <ul
        aria-label={labels.order}
        className="divide-y text-sm @xl:hidden"
        data-slot="order-list-cards"
      >
        {rows.length === 0 && (
          <li className="px-4 py-12 text-center text-muted-foreground">
            {labels.empty}
          </li>
        )}
        {onBulkAction && rows.length > 0 && (
          <li className="flex items-center gap-3 px-3 py-2 text-xs text-muted-foreground">
            <Checkbox
              aria-label={labels.selectAll}
              checked={allSelected}
              onCheckedChange={(checked) =>
                setSelected(
                  checked ? new Set(rows.map((o) => o.id)) : new Set()
                )
              }
            />
            {selected.size > 0
              ? labels.selected.replace("{count}", String(selected.size))
              : labels.selectAll}
          </li>
        )}
        {rows.map((order) => {
          const totals = orderTotals(order)
          const onClick = rowClick(order)
          return (
            <li
              key={order.id}
              data-state={rowState(order)}
              onClick={onClick}
              className={cn(
                "flex gap-3 px-3 py-2.5 data-[state=open]:bg-muted data-[state=selected]:bg-muted/50",
                onClick && "cursor-pointer"
              )}
            >
              {onBulkAction && (
                <Checkbox
                  className="mt-0.5"
                  aria-label={labels.selectOrder.replace(
                    "{number}",
                    order.number
                  )}
                  checked={selected.has(order.id)}
                  onCheckedChange={(checked) => toggle(order.id, checked)}
                />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-baseline gap-2">
                  <span className="whitespace-nowrap">{numberLink(order)}</span>
                  <span className="min-w-0 truncate text-xs text-muted-foreground">
                    {formatDateTime(order.createdAt, locale)}
                  </span>
                  <span className="ml-auto font-medium whitespace-nowrap tabular-nums">
                    {formatMoney(totals.total, money)}
                  </span>
                </div>
                <div className="flex items-baseline gap-2 text-muted-foreground">
                  <span
                    className="min-w-0 truncate"
                    title={order.customer.name}
                  >
                    {order.customer.name}
                  </span>
                  <span className="ml-auto shrink-0 text-xs whitespace-nowrap">
                    {pluralLabel(
                      totals.items,
                      labels.itemsCount,
                      labels.itemsCountOne,
                      locale
                    ).replace("{count}", formatNumber(totals.items, locale))}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  <PaymentBadge
                    status={order.payment}
                    labels={labels.payments}
                  />
                  <FulfillmentBadge
                    status={fulfillmentStatus(order)}
                    labels={labels.fulfillments}
                  />
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <div className="relative hidden overflow-x-auto @xl:block">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr className="border-b">
              {onBulkAction && (
                <th className="w-10 px-3 py-2">
                  <Checkbox
                    aria-label={labels.selectAll}
                    checked={allSelected}
                    onCheckedChange={(checked) =>
                      setSelected(
                        checked ? new Set(rows.map((o) => o.id)) : new Set()
                      )
                    }
                  />
                </th>
              )}
              <th className="px-3 py-2 font-medium">{labels.order}</th>
              {!compact && (
                <th className="hidden px-3 py-2 font-medium @2xl:table-cell">
                  {labels.date}
                </th>
              )}
              <th className="px-3 py-2 font-medium">{labels.customer}</th>
              {!compact && (
                <th className="hidden px-3 py-2 font-medium @4xl:table-cell">
                  {labels.channel}
                </th>
              )}
              <th className="px-3 py-2 text-right font-medium">
                {labels.total}
              </th>
              <th className="px-3 py-2 font-medium">{labels.payment}</th>
              <th className="px-3 py-2 font-medium">{labels.fulfillment}</th>
              {!compact && (
                <th className="hidden px-3 py-2 font-medium @3xl:table-cell">
                  {labels.items}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={99}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  {labels.empty}
                </td>
              </tr>
            )}
            {rows.map((order) => {
              const totals = orderTotals(order)
              const href = hrefFor?.(order)
              const open = <span className="font-medium">{order.number}</span>
              return (
                <tr
                  key={order.id}
                  data-state={
                    order.id === selectedId
                      ? "open"
                      : selected.has(order.id)
                        ? "selected"
                        : undefined
                  }
                  onClick={
                    onOpen && !href
                      ? (event) => {
                          if (
                            (event.target as HTMLElement).closest(
                              "button,a,input,[role=checkbox]"
                            )
                          )
                            return
                          onOpen(order)
                        }
                      : undefined
                  }
                  className={cn(
                    "border-b last:border-0 hover:bg-muted/40 data-[state=open]:bg-muted data-[state=selected]:bg-muted/50",
                    onOpen && !href && "cursor-pointer"
                  )}
                >
                  {onBulkAction && (
                    <td className="px-3 py-2">
                      <Checkbox
                        aria-label={labels.selectOrder.replace(
                          "{number}",
                          order.number
                        )}
                        checked={selected.has(order.id)}
                        onCheckedChange={(checked) => {
                          const next = new Set(selected)
                          if (checked) next.add(order.id)
                          else next.delete(order.id)
                          setSelected(next)
                        }}
                      />
                    </td>
                  )}
                  <td className="px-3 py-2 whitespace-nowrap">
                    {href ? (
                      <LinkAs href={href} className="hover:underline">
                        {open}
                      </LinkAs>
                    ) : onOpen ? (
                      <button
                        type="button"
                        className="hover:underline"
                        onClick={() => onOpen(order)}
                      >
                        {open}
                      </button>
                    ) : (
                      open
                    )}
                    <span
                      className={cn(
                        "block text-xs text-muted-foreground",
                        !compact && "@2xl:hidden"
                      )}
                    >
                      {formatDateTime(order.createdAt, locale)}
                    </span>
                  </td>
                  {!compact && (
                    <td className="hidden px-3 py-2 whitespace-nowrap text-muted-foreground @2xl:table-cell">
                      {formatDateTime(order.createdAt, locale)}
                    </td>
                  )}
                  <td className="max-w-48 truncate px-3 py-2">
                    {order.customer.name}
                  </td>
                  {!compact && (
                    <td className="hidden px-3 py-2 text-muted-foreground @4xl:table-cell">
                      {order.channel}
                    </td>
                  )}
                  <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                    {formatMoney(totals.total, money)}
                  </td>
                  <td className="px-3 py-2">
                    <PaymentBadge
                      status={order.payment}
                      labels={labels.payments}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <FulfillmentBadge
                      status={fulfillmentStatus(order)}
                      labels={labels.fulfillments}
                    />
                  </td>
                  {!compact && (
                    <td className="hidden px-3 py-2 text-muted-foreground @3xl:table-cell">
                      <span className="whitespace-nowrap">
                        {pluralLabel(
                          totals.items,
                          labels.itemsCount,
                          labels.itemsCountOne,
                          locale
                        ).replace(
                          "{count}",
                          formatNumber(totals.items, locale)
                        )}
                      </span>
                      {order.tags && order.tags.length > 0 && (
                        <span className="ml-2 inline-flex gap-1">
                          {order.tags.slice(0, 2).map((t) => (
                            <Badge key={t} variant="outline">
                              {t}
                            </Badge>
                          ))}
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <nav
          aria-label={labels.order}
          className="flex items-center justify-end gap-2 border-t px-3 py-2 text-sm text-muted-foreground"
        >
          <span className="tabular-nums">
            {labels.range
              .replace("{from}", String((current - 1) * pageSize + 1))
              .replace(
                "{to}",
                String(Math.min(current * pageSize, filtered.length))
              )
              .replace("{total}", String(filtered.length))}
          </span>
          <Button
            size="icon-sm"
            variant="outline"
            disabled={current <= 1}
            onClick={() => setPage(current - 1)}
          >
            <ChevronLeftIcon />
            <span className="sr-only">{labels.previous}</span>
          </Button>
          <Button
            size="icon-sm"
            variant="outline"
            disabled={current >= pages}
            onClick={() => setPage(current + 1)}
          >
            <ChevronRightIcon />
            <span className="sr-only">{labels.next}</span>
          </Button>
        </nav>
      )}
    </Card>
  )
}
