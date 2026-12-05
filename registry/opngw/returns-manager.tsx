"use client"

import {
  CheckIcon,
  PackageOpenIcon,
  PrinterIcon,
  RefreshCcwIcon,
  Undo2Icon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  formatDate,
  formatMoney,
  type MoneyFormat,
} from "@/components/opngw/commerce-format"
import { StatusBadge, type Tone } from "@/components/opngw/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

export type ReturnStatus =
  "requested" | "approved" | "rejected" | "received" | "refunded" | "exchanged"

export type ReturnReason =
  | "size_too_small"
  | "size_too_large"
  | "not_as_described"
  | "defective"
  | "wrong_item"
  | "changed_mind"
  | "other"

export type ItemCondition = "as_new" | "opened" | "damaged"
export type ReturnResolution = "refund" | "exchange" | "store_credit"

/** One returned line; price in cents. */
export interface ReturnLine {
  id: string
  name: string
  variant?: string
  imageUrl?: string
  price: number
  quantity: number
  reason: ReturnReason
  /** The customer's words. */
  comment?: string
  /** Set on inspection. */
  condition?: ItemCondition
  restock?: boolean
  /** For an exchange: the wanted variant. */
  exchangeFor?: string
}

/** A return label. */
export interface ReturnLabel {
  carrier: string
  trackingNumber: string
  url?: string
}

/** A return request (RMA). */
export interface ReturnRequest {
  id: string
  /** e.g. `RMA-1042`. */
  number: string
  orderNumber: string
  customer: { name: string; email: string }
  createdAt: string
  status: ReturnStatus
  resolution: ReturnResolution
  lines: ReturnLine[]
  label?: ReturnLabel
  rejectReason?: string
  /** Refunded or credited amount in cents once resolved. */
  amount?: number
}

/** The texts of the returns manager. */
export interface ReturnsManagerLabels {
  title: string
  all: string
  statuses: Record<ReturnStatus, string>
  reasons: Record<ReturnReason, string>
  conditions: Record<ItemCondition, string>
  resolutions: Record<ReturnResolution, string>
  order: string
  requested: string
  resolution: string
  approve: string
  reject: string
  rejectReason: string
  confirmReject: string
  cancel: string
  createLabel: string
  printLabel: string
  label: string
  receive: string
  inspectTitle: string
  condition: string
  restock: string
  restockingFee: string
  refundAmount: string
  /** Refund `{amount}`. */
  refund: string
  /** Issue `{amount}` store credit. */
  credit: string
  exchange: string
  exchangeFor: string
  empty: string
  select: string
  steps: [string, string, string, string]
}

export const RETURNS_MANAGER_LABELS: ReturnsManagerLabels = {
  title: "Returns",
  all: "All",
  statuses: {
    requested: "Requested",
    approved: "Approved",
    rejected: "Rejected",
    received: "Received",
    refunded: "Refunded",
    exchanged: "Exchanged",
  },
  reasons: {
    size_too_small: "Size too small",
    size_too_large: "Size too large",
    not_as_described: "Not as described",
    defective: "Defective",
    wrong_item: "Wrong item sent",
    changed_mind: "Changed mind",
    other: "Other",
  },
  conditions: {
    as_new: "As new",
    opened: "Opened, resellable",
    damaged: "Damaged",
  },
  resolutions: {
    refund: "Refund",
    exchange: "Exchange",
    store_credit: "Store credit",
  },
  order: "Order",
  requested: "Requested",
  resolution: "Customer wants",
  approve: "Approve",
  reject: "Reject",
  rejectReason: "Reason for the customer",
  confirmReject: "Reject return",
  cancel: "Cancel",
  createLabel: "Create return label",
  printLabel: "Print label",
  label: "Return label",
  receive: "Receive and inspect",
  inspectTitle: "Inspection",
  condition: "Condition",
  restock: "Restock",
  restockingFee: "Restocking fee",
  refundAmount: "Amount",
  refund: "Refund {amount}",
  credit: "Issue {amount} store credit",
  exchange: "Ship exchange",
  exchangeFor: "Exchange for",
  empty: "No returns in this view.",
  select: "Select a return to see its details.",
  steps: ["Requested", "Approved", "Received", "Resolved"],
}

const TONE: Record<ReturnStatus, Tone> = {
  requested: "warning",
  approved: "info",
  rejected: "danger",
  received: "info",
  refunded: "success",
  exchanged: "success",
}

const STEP: Record<ReturnStatus, number> = {
  requested: 0,
  approved: 1,
  rejected: 1,
  received: 2,
  refunded: 3,
  exchanged: 3,
}

/**
 * Returns (RMA) for a shop: a list of return requests by status, and the selected return with
 * its progress (requested, approved, received, resolved), lines with reason and customer
 * comment, approve or reject with a reason, a return label (created by `onCreateLabel`, printed
 * by `onPrintLabel`), receiving with an inspection per line (condition, restock), and the
 * resolution: refund (with an optional restocking fee), store credit or exchange. Keeps its own
 * copy of the returns and reports every change through `onChange`.
 */
export function ReturnsManager({
  returns: initial,
  defaultSelected,
  onChange,
  onCreateLabel = (r) => ({
    carrier: "UPS",
    trackingNumber: `1ZRET${r.number.replace(/\D/g, "").padStart(10, "0")}`,
  }),
  onPrintLabel,
  restockingFeePercent = 0,
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: MoneyFormat & {
  returns: ReturnRequest[]
  defaultSelected?: string
  /** Gets the changed return after every action. */
  onChange?: (request: ReturnRequest) => void
  /** Creates the label of an approved return. */
  onCreateLabel?: (request: ReturnRequest) => ReturnLabel
  onPrintLabel?: (request: ReturnRequest) => void
  /** A fee kept from refunds of opened items, in percent. */
  restockingFeePercent?: number
  labels?: Partial<ReturnsManagerLabels>
  className?: string
}) {
  const labels = { ...RETURNS_MANAGER_LABELS, ...custom }
  const [returns, setReturns] = React.useState(initial)
  const [selectedId, setSelectedId] = React.useState(
    defaultSelected ?? initial[0]?.id
  )
  const [filter, setFilter] = React.useState<ReturnStatus | "all">("all")
  const money = { locale, currency }
  const selected = returns.find((r) => r.id === selectedId)
  const visible = returns.filter((r) => filter === "all" || r.status === filter)

  function update(next: ReturnRequest) {
    setReturns((all) => all.map((r) => (r.id === next.id ? next : r)))
    onChange?.(next)
  }

  const filters: (ReturnStatus | "all")[] = [
    "all",
    "requested",
    "approved",
    "received",
    "refunded",
    "rejected",
  ]

  return (
    <div
      data-slot="returns-manager"
      className={cn(
        "@container/returns grid gap-4 @3xl/returns:grid-cols-[20rem_1fr]",
        className
      )}
    >
      <Card className="gap-0 py-0">
        <div className="flex flex-wrap gap-1 border-b p-2">
          {filters.map((f) => (
            <Button
              key={f}
              size="xs"
              variant={filter === f ? "secondary" : "ghost"}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? labels.all : labels.statuses[f]}
            </Button>
          ))}
        </div>
        {visible.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">
            {labels.empty}
          </p>
        ) : (
          <ul className="max-h-[32rem] divide-y overflow-y-auto">
            {visible.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  aria-current={r.id === selectedId || undefined}
                  onClick={() => setSelectedId(r.id)}
                  className="flex w-full flex-col gap-1 px-3 py-2.5 text-left hover:bg-muted/50 aria-[current]:bg-muted"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-medium">
                      {r.number}
                    </span>
                    <StatusBadge tone={TONE[r.status]}>
                      {labels.statuses[r.status]}
                    </StatusBadge>
                  </span>
                  <span className="truncate text-sm">{r.customer.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {r.orderNumber} · {formatDate(r.createdAt, locale)} ·{" "}
                    {labels.reasons[r.lines[0]!.reason]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {selected ? (
        <ReturnDetail
          key={selected.id + selected.status}
          request={selected}
          labels={labels}
          money={money}
          locale={locale}
          restockingFeePercent={restockingFeePercent}
          onUpdate={update}
          onCreateLabel={onCreateLabel}
          onPrintLabel={onPrintLabel}
        />
      ) : (
        <Card className="items-center justify-center p-10 text-sm text-muted-foreground">
          {labels.select}
        </Card>
      )}
    </div>
  )
}

function ReturnDetail({
  request: r,
  labels,
  money,
  locale,
  restockingFeePercent,
  onUpdate,
  onCreateLabel,
  onPrintLabel,
}: {
  request: ReturnRequest
  labels: ReturnsManagerLabels
  money: MoneyFormat
  locale: string
  restockingFeePercent: number
  onUpdate: (r: ReturnRequest) => void
  onCreateLabel: (r: ReturnRequest) => ReturnLabel
  onPrintLabel?: (r: ReturnRequest) => void
}) {
  const [rejecting, setRejecting] = React.useState(false)
  const [rejectText, setRejectText] = React.useState("")
  const [lines, setLines] = React.useState(r.lines)
  const [resolution, setResolution] = React.useState(r.resolution)
  const step = STEP[r.status]
  const gross = lines.reduce((s, l) => s + l.price * l.quantity, 0)
  const fee = Math.round(
    lines
      .filter((l) => l.condition === "opened")
      .reduce((s, l) => s + l.price * l.quantity, 0) *
      (restockingFeePercent / 100)
  )
  const damagedByCustomer = lines
    .filter((l) => l.condition === "damaged" && l.reason !== "defective")
    .reduce((s, l) => s + l.price * l.quantity, 0)
  const amount = Math.max(0, gross - fee - damagedByCustomer)
  const setLine = (id: string, patch: Partial<ReturnLine>) =>
    setLines(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)))
  const inspected = lines.every((l) => l.condition)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          <span className="font-mono">{r.number}</span>
          <StatusBadge tone={TONE[r.status]}>
            {labels.statuses[r.status]}
          </StatusBadge>
        </CardTitle>
        <CardDescription>
          {labels.order} {r.orderNumber} · {r.customer.name} ·{" "}
          {labels.requested} {formatDate(r.createdAt, locale)}
        </CardDescription>
        <CardAction>
          <Badge variant="outline">
            {labels.resolution}: {labels.resolutions[r.resolution]}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ol className="grid grid-cols-4 gap-1" aria-label={labels.title}>
          {labels.steps.map((s, i) => {
            const done = i <= step && r.status !== "rejected"
            const failed = r.status === "rejected" && i === 1
            return (
              <li
                key={s}
                aria-current={i === step || undefined}
                className="flex flex-col gap-1 text-xs"
              >
                <span
                  className={cn(
                    "h-1.5 rounded-full bg-muted",
                    done && "bg-primary",
                    failed && "bg-destructive"
                  )}
                />
                <span
                  className={cn(
                    "text-muted-foreground",
                    (done || failed) && "text-foreground"
                  )}
                >
                  {failed ? labels.statuses.rejected : s}
                </span>
              </li>
            )
          })}
        </ol>

        <ul className="divide-y rounded-lg border">
          {lines.map((l) => (
            <li key={l.id} className="flex flex-col gap-2 p-3">
              <div className="flex items-start gap-3">
                <div className="size-12 shrink-0 overflow-hidden rounded-md border bg-muted">
                  {l.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={l.imageUrl}
                      alt=""
                      className="size-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-medium">
                    {l.name}{" "}
                    <span className="font-normal text-muted-foreground">
                      {l.variant} × {l.quantity}
                    </span>
                  </p>
                  <p>
                    <Badge variant="secondary">
                      {labels.reasons[l.reason]}
                    </Badge>
                    {l.exchangeFor && (
                      <span className="ml-2 text-xs text-muted-foreground">
                        {labels.exchangeFor}: {l.exchangeFor}
                      </span>
                    )}
                  </p>
                  {l.comment && (
                    <p className="mt-1 text-muted-foreground italic">
                      “{l.comment}”
                    </p>
                  )}
                </div>
                <span className="text-sm tabular-nums">
                  {formatMoney(l.price * l.quantity, money)}
                </span>
              </div>
              {r.status === "received" && (
                <div className="flex flex-wrap items-center gap-3 pl-15 text-sm">
                  <NativeSelect
                    size="sm"
                    aria-label={`${labels.condition}: ${l.name}`}
                    value={l.condition ?? ""}
                    onChange={(e) =>
                      setLine(l.id, {
                        condition: (e.currentTarget.value ||
                          undefined) as ItemCondition,
                        restock: e.currentTarget.value !== "damaged",
                      })
                    }
                  >
                    <NativeSelectOption value="">
                      {labels.condition}…
                    </NativeSelectOption>
                    {(["as_new", "opened", "damaged"] as const).map((c) => (
                      <NativeSelectOption key={c} value={c}>
                        {labels.conditions[c]}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  <label className="flex items-center gap-1.5">
                    <Checkbox
                      checked={!!l.restock}
                      disabled={!l.condition}
                      onCheckedChange={(c) => setLine(l.id, { restock: !!c })}
                    />
                    {labels.restock}
                  </label>
                </div>
              )}
              {r.status !== "received" && l.condition && (
                <p className="pl-15 text-xs text-muted-foreground">
                  {labels.conditions[l.condition]}
                  {l.restock ? ` · ${labels.restock}` : ""}
                </p>
              )}
            </li>
          ))}
        </ul>

        {r.label && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg bg-muted/50 p-3 text-sm">
            <span className="font-medium">{labels.label}</span>
            <span>{r.label.carrier}</span>
            <span className="font-mono text-xs">{r.label.trackingNumber}</span>
            {onPrintLabel && (
              <Button
                size="xs"
                variant="ghost"
                className="ml-auto"
                onClick={() => onPrintLabel(r)}
              >
                <PrinterIcon /> {labels.printLabel}
              </Button>
            )}
          </div>
        )}
        {r.rejectReason && (
          <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm">
            {r.rejectReason}
          </p>
        )}

        {r.status === "requested" &&
          (rejecting ? (
            <form
              className="flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                onUpdate({
                  ...r,
                  status: "rejected",
                  rejectReason: rejectText.trim(),
                })
              }}
            >
              <Textarea
                aria-label={labels.rejectReason}
                placeholder={labels.rejectReason}
                required
                value={rejectText}
                onChange={(e) => setRejectText(e.currentTarget.value)}
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setRejecting(false)}
                >
                  {labels.cancel}
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={!rejectText.trim()}
                >
                  {labels.confirmReject}
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={() => setRejecting(true)}>
                <XIcon /> {labels.reject}
              </Button>
              <Button onClick={() => onUpdate({ ...r, status: "approved" })}>
                <CheckIcon /> {labels.approve}
              </Button>
            </div>
          ))}

        {r.status === "approved" && (
          <div className="flex flex-wrap justify-end gap-2">
            {!r.label && (
              <Button
                variant="outline"
                onClick={() => onUpdate({ ...r, label: onCreateLabel(r) })}
              >
                <PrinterIcon /> {labels.createLabel}
              </Button>
            )}
            <Button onClick={() => onUpdate({ ...r, status: "received" })}>
              <PackageOpenIcon /> {labels.receive}
            </Button>
          </div>
        )}

        {r.status === "received" && (
          <>
            <Separator />
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium">{labels.resolution}</span>
                {(["refund", "store_credit", "exchange"] as const).map((v) => (
                  <Button
                    key={v}
                    size="xs"
                    variant={resolution === v ? "secondary" : "ghost"}
                    aria-pressed={resolution === v}
                    onClick={() => setResolution(v)}
                  >
                    {labels.resolutions[v]}
                  </Button>
                ))}
              </div>
              {resolution !== "exchange" && (
                <dl className="flex flex-col gap-1 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">
                      {labels.refundAmount}
                    </dt>
                    <dd className="tabular-nums">
                      {formatMoney(gross, money)}
                    </dd>
                  </div>
                  {fee > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">
                        {labels.restockingFee} ({restockingFeePercent} %)
                      </dt>
                      <dd className="tabular-nums">
                        −{formatMoney(fee, money)}
                      </dd>
                    </div>
                  )}
                  {damagedByCustomer > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">
                        {labels.conditions.damaged}
                      </dt>
                      <dd className="tabular-nums">
                        −{formatMoney(damagedByCustomer, money)}
                      </dd>
                    </div>
                  )}
                </dl>
              )}
              <Button
                className="self-end"
                disabled={!inspected}
                onClick={() =>
                  onUpdate({
                    ...r,
                    lines,
                    resolution,
                    status:
                      resolution === "exchange" ? "exchanged" : "refunded",
                    amount: resolution === "exchange" ? 0 : amount,
                  })
                }
              >
                {resolution === "exchange" ? (
                  <>
                    <RefreshCcwIcon /> {labels.exchange}
                  </>
                ) : (
                  <>
                    <Undo2Icon />{" "}
                    {(resolution === "refund"
                      ? labels.refund
                      : labels.credit
                    ).replace("{amount}", formatMoney(amount, money))}
                  </>
                )}
              </Button>
            </div>
          </>
        )}
        {(r.status === "refunded" || r.status === "exchanged") &&
          r.amount !== undefined &&
          r.amount > 0 && (
            <p className="text-right text-sm font-medium tabular-nums">
              {labels.resolutions[r.resolution]}: {formatMoney(r.amount, money)}
            </p>
          )}
      </CardContent>
    </Card>
  )
}
