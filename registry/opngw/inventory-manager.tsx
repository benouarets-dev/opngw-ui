"use client"

import {
  AlertTriangleIcon,
  ArrowRightIcon,
  HistoryIcon,
  PackageIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
  TruckIcon,
} from "lucide-react"
import * as React from "react"

import {
  formatDateTime,
  formatNumber,
  pluralLabel,
} from "@/components/opngw/commerce-format"
import { StatusBadge, type Tone } from "@/components/opngw/status-badge"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** A place that holds stock: a warehouse, a shop, a 3PL. */
export interface InventoryLocation {
  id: string
  name: string
  /** e.g. "Warehouse", "Retail". */
  kind?: string
}

/** The quantities of one item at one location. */
export interface StockLevel {
  onHand: number
  /** Reserved by unfulfilled orders. */
  committed: number
  /** On the way (purchase orders, transfers). */
  incoming: number
}

/** A stocked item (a product variant). */
export interface InventoryItem {
  id: string
  name: string
  /** e.g. "M / Navy". */
  variant?: string
  sku: string
  imageUrl?: string
  /** Alert when the available quantity (all locations) is at or below. */
  reorderPoint?: number
  stock: Record<string, StockLevel>
}

export type AdjustmentReason =
  | "received"
  | "correction"
  | "count"
  | "damaged"
  | "loss"
  | "returned"
  | "promotion"
  | "transfer"
  | "sale"

/** One change of stock in the history. */
export interface InventoryMovement {
  id: string
  at: string
  itemId: string
  locationId: string
  /** The change of the on-hand quantity. */
  delta: number
  reason: AdjustmentReason
  note?: string
  by?: string
}

export type TransferStatus = "in_transit" | "received" | "cancelled"

/** A transfer of stock between two locations. */
export interface InventoryTransfer {
  id: string
  number: string
  from: string
  to: string
  status: TransferStatus
  createdAt: string
  lines: { itemId: string; quantity: number }[]
}

/** An adjustment as `onAdjust` reports it. */
export interface InventoryAdjustment {
  itemId: string
  locationId: string
  delta: number
  reason: AdjustmentReason
  note?: string
}

/** The texts of the inventory manager. */
export interface InventoryManagerLabels {
  title: string
  description: string
  stock: string
  transfers: string
  history: string
  allLocations: string
  search: string
  lowOnly: string
  product: string
  sku: string
  onHand: string
  committed: string
  available: string
  incoming: string
  adjust: string
  lowStock: string
  outOfStock: string
  /** `{count}` items at or below their reorder point. */
  alertsTitle: string
  /** `alertsTitle` when the count is singular. */
  alertsTitleOne?: string
  alertsDescription: string
  reorderPoint: string
  adjustTitle: string
  adjustDescription: string
  location: string
  mode: string
  modeAdd: string
  modeRemove: string
  modeSet: string
  quantity: string
  reason: string
  note: string
  save: string
  cancel: string
  /** `{before}` → `{after}`. */
  preview: string
  newTransfer: string
  transferTitle: string
  from: string
  to: string
  addLine: string
  removeLine: string
  createTransfer: string
  markReceived: string
  cancelTransfer: string
  noTransfers: string
  /** `{count}` units. */
  units: string
  /** `units` when the count is singular. */
  unitsOne?: string
  noMovements: string
  when: string
  change: string
  by: string
  noItems: string
  reasons: Record<AdjustmentReason, string>
  transferStatus: Record<TransferStatus, string>
}

export const INVENTORY_MANAGER_LABELS: InventoryManagerLabels = {
  title: "Inventory",
  description: "Stock per location, adjustments, transfers and history.",
  stock: "Stock",
  transfers: "Transfers",
  history: "History",
  allLocations: "All locations",
  search: "Search products or SKUs",
  lowOnly: "Low stock only",
  product: "Product",
  sku: "SKU",
  onHand: "On hand",
  committed: "Committed",
  available: "Available",
  incoming: "Incoming",
  adjust: "Adjust",
  lowStock: "Low stock",
  outOfStock: "Out of stock",
  alertsTitle: "{count} items need reordering",
  alertsTitleOne: "{count} item needs reordering",
  alertsDescription: "Available stock is at or below the reorder point.",
  reorderPoint: "Reorder point",
  adjustTitle: "Adjust stock",
  adjustDescription: "Changes are recorded in the inventory history.",
  location: "Location",
  mode: "Adjustment",
  modeAdd: "Add",
  modeRemove: "Remove",
  modeSet: "Set to",
  quantity: "Quantity",
  reason: "Reason",
  note: "Note",
  save: "Save",
  cancel: "Cancel",
  preview: "On hand: {before} → {after}",
  newTransfer: "New transfer",
  transferTitle: "Transfer stock",
  from: "From",
  to: "To",
  addLine: "Add product",
  removeLine: "Remove product",
  createTransfer: "Create transfer",
  markReceived: "Mark received",
  cancelTransfer: "Cancel",
  noTransfers: "No transfers yet.",
  units: "{count} units",
  unitsOne: "{count} unit",
  noMovements: "No stock movements.",
  when: "When",
  change: "Change",
  by: "By",
  noItems: "No products match.",
  reasons: {
    received: "Received",
    correction: "Correction",
    count: "Cycle count",
    damaged: "Damaged",
    loss: "Theft or loss",
    returned: "Returned",
    promotion: "Promotion",
    transfer: "Transfer",
    sale: "Sale",
  },
  transferStatus: {
    in_transit: "In transit",
    received: "Received",
    cancelled: "Cancelled",
  },
}

const TRANSFER_TONE: Record<TransferStatus, Tone> = {
  in_transit: "info",
  received: "success",
  cancelled: "neutral",
}

const ADJUST_REASONS: AdjustmentReason[] = [
  "received",
  "correction",
  "count",
  "damaged",
  "loss",
  "returned",
  "promotion",
]

const EMPTY: StockLevel = { onHand: 0, committed: 0, incoming: 0 }

function level(item: InventoryItem, locationId: string | null): StockLevel {
  if (locationId) return item.stock[locationId] ?? EMPTY
  return Object.values(item.stock).reduce(
    (sum, s) => ({
      onHand: sum.onHand + s.onHand,
      committed: sum.committed + s.committed,
      incoming: sum.incoming + s.incoming,
    }),
    EMPTY
  )
}

const available = (s: StockLevel) => s.onHand - s.committed

/**
 * Inventory across locations (Shopify Admin style): on hand, committed, available and incoming
 * per item and location, low-stock alerts against reorder points, adjustments with a reason and
 * note (add, remove or set after a count), transfers between locations (in transit, received)
 * and the history of every movement. It keeps its own copy seeded from the props and reports
 * each change through `onAdjust`, `onTransfer` and `onTransferStatus` for persisting.
 */
export function InventoryManager({
  locations,
  items: initialItems,
  movements: initialMovements = [],
  transfers: initialTransfers = [],
  onAdjust,
  onTransfer,
  onTransferStatus,
  user = "You",
  now = () => new Date().toISOString(),
  locale = "en-US",
  defaultTab = "stock",
  labels: custom,
  className,
}: {
  locations: InventoryLocation[]
  items: InventoryItem[]
  movements?: InventoryMovement[]
  transfers?: InventoryTransfer[]
  onAdjust?: (adjustment: InventoryAdjustment) => void
  onTransfer?: (transfer: InventoryTransfer) => void
  onTransferStatus?: (id: string, status: TransferStatus) => void
  /** The name recorded on new movements. */
  user?: string
  /** The time of new movements (ISO); pass a fixed clock for stable demos. */
  now?: () => string
  locale?: string
  defaultTab?: "stock" | "transfers" | "history"
  labels?: Partial<InventoryManagerLabels>
  className?: string
}) {
  const labels = { ...INVENTORY_MANAGER_LABELS, ...custom }
  const [items, setItems] = React.useState(initialItems)
  const [movements, setMovements] = React.useState(initialMovements)
  const [transfers, setTransfers] = React.useState(initialTransfers)
  const [locationId, setLocationId] = React.useState<string | null>(null)
  const [query, setQuery] = React.useState("")
  const [lowOnly, setLowOnly] = React.useState(false)
  const [adjusting, setAdjusting] = React.useState<InventoryItem | null>(null)
  const [transferOpen, setTransferOpen] = React.useState(false)
  const [historyItem, setHistoryItem] = React.useState<string>("")
  const seq = React.useRef(1)
  const nextId = (prefix: string) => `${prefix}-new-${seq.current++}`
  const num = (n: number) => formatNumber(n, locale)
  const locationName = (id: string) =>
    locations.find((l) => l.id === id)?.name ?? id
  const itemById = (id: string) => items.find((i) => i.id === id)

  const isLow = (item: InventoryItem) =>
    item.reorderPoint !== undefined &&
    available(level(item, null)) <= item.reorderPoint
  const low = items.filter(isLow)
  const q = query.trim().toLowerCase()
  const visible = items.filter(
    (item) =>
      (!q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q)) &&
      (!lowOnly || isLow(item))
  )

  function changeStock(
    itemId: string,
    locId: string,
    patch: (s: StockLevel) => StockLevel
  ) {
    setItems((all) =>
      all.map((item) =>
        item.id === itemId
          ? {
              ...item,
              stock: {
                ...item.stock,
                [locId]: patch(item.stock[locId] ?? EMPTY),
              },
            }
          : item
      )
    )
  }

  function record(
    entries: Omit<InventoryMovement, "id" | "at" | "by">[]
  ): void {
    const at = now()
    setMovements((all) => [
      ...entries.map((e) => ({ ...e, id: nextId("mv"), at, by: user })),
      ...all,
    ])
  }

  function adjust(adjustment: InventoryAdjustment) {
    changeStock(adjustment.itemId, adjustment.locationId, (s) => ({
      ...s,
      onHand: Math.max(0, s.onHand + adjustment.delta),
    }))
    record([adjustment])
    onAdjust?.(adjustment)
  }

  function createTransfer(
    from: string,
    to: string,
    lines: InventoryTransfer["lines"]
  ) {
    const transfer: InventoryTransfer = {
      id: nextId("tr"),
      number: `#T${1000 + transfers.length + 1}`,
      from,
      to,
      status: "in_transit",
      createdAt: now(),
      lines,
    }
    for (const line of lines) {
      changeStock(line.itemId, from, (s) => ({
        ...s,
        onHand: Math.max(0, s.onHand - line.quantity),
      }))
      changeStock(line.itemId, to, (s) => ({
        ...s,
        incoming: s.incoming + line.quantity,
      }))
    }
    record(
      lines.map((line) => ({
        itemId: line.itemId,
        locationId: from,
        delta: -line.quantity,
        reason: "transfer" as const,
        note: `${transfer.number} → ${locationName(to)}`,
      }))
    )
    setTransfers((all) => [transfer, ...all])
    onTransfer?.(transfer)
  }

  function setTransferStatus(
    transfer: InventoryTransfer,
    status: TransferStatus
  ) {
    const target = status === "received" ? transfer.to : transfer.from
    for (const line of transfer.lines) {
      changeStock(line.itemId, transfer.to, (s) => ({
        ...s,
        incoming: Math.max(0, s.incoming - line.quantity),
      }))
      changeStock(line.itemId, target, (s) => ({
        ...s,
        onHand: s.onHand + line.quantity,
      }))
    }
    record(
      transfer.lines.map((line) => ({
        itemId: line.itemId,
        locationId: target,
        delta: line.quantity,
        reason: "transfer" as const,
        note: transfer.number,
      }))
    )
    setTransfers((all) =>
      all.map((t) => (t.id === transfer.id ? { ...t, status } : t))
    )
    onTransferStatus?.(transfer.id, status)
  }

  const shownMovements = historyItem
    ? movements.filter((m) => m.itemId === historyItem)
    : movements

  return (
    <div
      data-slot="inventory-manager"
      className={cn("@container flex flex-col gap-4", className)}
    >
      {low.length > 0 && (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-xl border border-warning/40 bg-warning/10 p-4 @xl:flex-row @xl:items-center"
        >
          <AlertTriangleIcon
            aria-hidden
            className="size-5 shrink-0 text-warning"
          />
          <div className="flex-1">
            <p className="font-medium">
              {pluralLabel(
                low.length,
                labels.alertsTitle,
                labels.alertsTitleOne,
                locale
              ).replace("{count}", String(low.length))}
            </p>
            <p className="text-sm text-muted-foreground">
              {low
                .slice(0, 4)
                .map((i) => `${i.name}${i.variant ? ` (${i.variant})` : ""}`)
                .join(", ")}
              {low.length > 4 ? ", …" : ""}
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={() => setLowOnly(true)}>
            {labels.lowOnly}
          </Button>
        </div>
      )}

      <UnderlineTabs defaultValue={defaultTab}>
        <UnderlineTabsList>
          <UnderlineTabsTrigger value="stock">
            <PackageIcon /> {labels.stock}
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="transfers">
            <TruckIcon /> {labels.transfers}
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="history">
            <HistoryIcon /> {labels.history}
          </UnderlineTabsTrigger>
        </UnderlineTabsList>

        <UnderlineTabsContent value="stock">
          <Card className="gap-0 py-0">
            <div className="flex flex-wrap items-center gap-2 border-b p-3">
              <NativeSelect
                size="sm"
                aria-label={labels.location}
                value={locationId ?? ""}
                onChange={(event) =>
                  setLocationId(event.currentTarget.value || null)
                }
              >
                <NativeSelectOption value="">
                  {labels.allLocations}
                </NativeSelectOption>
                {locations.map((l) => (
                  <NativeSelectOption key={l.id} value={l.id}>
                    {l.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              <InputGroup className="h-7 w-full @xl:w-64">
                <InputGroupAddon>
                  <SearchIcon />
                </InputGroupAddon>
                <InputGroupInput
                  type="search"
                  aria-label={labels.search}
                  placeholder={labels.search}
                  value={query}
                  onChange={(event) => setQuery(event.currentTarget.value)}
                />
              </InputGroup>
              <label className="ml-auto flex items-center gap-2 text-sm">
                <Switch checked={lowOnly} onCheckedChange={setLowOnly} />
                {labels.lowOnly}
              </label>
            </div>
            <div className="relative overflow-x-auto">
              <table className="w-full min-w-[40rem] text-sm">
                <thead className="text-left text-xs text-muted-foreground">
                  <tr className="border-b">
                    <th className="sticky left-0 z-10 bg-card px-4 py-2 font-medium">
                      {labels.product}
                    </th>
                    {locationId ? (
                      <>
                        <th className="px-3 py-2 text-right font-medium">
                          {labels.onHand}
                        </th>
                        <th className="px-3 py-2 text-right font-medium">
                          {labels.committed}
                        </th>
                        <th className="px-3 py-2 text-right font-medium">
                          {labels.available}
                        </th>
                        <th className="px-3 py-2 text-right font-medium">
                          {labels.incoming}
                        </th>
                      </>
                    ) : (
                      <>
                        {locations.map((l) => (
                          <th
                            key={l.id}
                            className="px-3 py-2 text-right font-medium"
                          >
                            {l.name}
                          </th>
                        ))}
                        <th className="px-3 py-2 text-right font-medium">
                          {labels.available}
                        </th>
                      </>
                    )}
                    <th className="px-4 py-2">
                      <span className="sr-only">{labels.adjust}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.length === 0 && (
                    <tr>
                      <td
                        colSpan={99}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        {labels.noItems}
                      </td>
                    </tr>
                  )}
                  {visible.map((item) => {
                    const total = level(item, null)
                    const here = level(item, locationId)
                    const avail = available(total)
                    return (
                      <tr key={item.id} className="border-b last:border-0">
                        {/* Sticky, so the product stays in view while the numbers scroll. */}
                        <td className="sticky left-0 z-10 max-w-44 bg-card px-4 py-2 shadow-[inset_-1px_0_0_var(--color-border)] @2xl:max-w-none @2xl:shadow-none">
                          <div className="flex items-center gap-3">
                            <div className="hidden size-9 shrink-0 overflow-hidden rounded-md border bg-muted @md:block">
                              {item.imageUrl && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={item.imageUrl}
                                  alt=""
                                  className="size-full object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                {item.name}
                                {item.variant && (
                                  <span className="font-normal text-muted-foreground">
                                    {" "}
                                    · {item.variant}
                                  </span>
                                )}
                              </p>
                              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-muted-foreground">
                                {item.sku}
                                {avail <= 0 ? (
                                  <Badge variant="destructive">
                                    {labels.outOfStock}
                                  </Badge>
                                ) : (
                                  isLow(item) && (
                                    <Badge
                                      variant="outline"
                                      className="border-warning/50 text-warning"
                                    >
                                      {labels.lowStock}
                                    </Badge>
                                  )
                                )}
                              </p>
                            </div>
                          </div>
                        </td>
                        {locationId ? (
                          <>
                            <td className="px-3 py-2 text-right tabular-nums">
                              {num(here.onHand)}
                            </td>
                            <td className="px-3 py-2 text-right text-muted-foreground tabular-nums">
                              {num(here.committed)}
                            </td>
                            <td className="px-3 py-2 text-right font-medium tabular-nums">
                              {num(available(here))}
                            </td>
                            <td className="px-3 py-2 text-right text-muted-foreground tabular-nums">
                              {here.incoming ? `+${num(here.incoming)}` : "—"}
                            </td>
                          </>
                        ) : (
                          <>
                            {locations.map((l) => (
                              <td
                                key={l.id}
                                className="px-3 py-2 text-right tabular-nums"
                              >
                                {num(available(level(item, l.id)))}
                                {level(item, l.id).incoming > 0 && (
                                  <span className="ml-1 text-xs text-info">
                                    +{num(level(item, l.id).incoming)}
                                  </span>
                                )}
                              </td>
                            ))}
                            <td
                              className={cn(
                                "px-3 py-2 text-right font-medium tabular-nums",
                                avail <= 0 && "text-destructive"
                              )}
                            >
                              {num(avail)}
                            </td>
                          </>
                        )}
                        <td className="px-4 py-2 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setAdjusting(item)}
                          >
                            {labels.adjust}
                          </Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </UnderlineTabsContent>

        <UnderlineTabsContent value="transfers">
          <Card>
            <CardHeader>
              <CardTitle>{labels.transfers}</CardTitle>
              <CardAction>
                <Button size="sm" onClick={() => setTransferOpen(true)}>
                  <PlusIcon /> {labels.newTransfer}
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              {transfers.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  {labels.noTransfers}
                </p>
              ) : (
                <ul className="divide-y">
                  {transfers.map((t) => {
                    const count = t.lines.reduce((s, l) => s + l.quantity, 0)
                    return (
                      <li
                        key={t.id}
                        className="flex flex-wrap items-center gap-3 py-3"
                      >
                        <span className="font-mono text-sm font-medium">
                          {t.number}
                        </span>
                        <span className="flex items-center gap-1 text-sm">
                          {locationName(t.from)}
                          <ArrowRightIcon
                            aria-label={labels.to}
                            className="size-3.5 text-muted-foreground"
                          />
                          {locationName(t.to)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {pluralLabel(
                            count,
                            labels.units,
                            labels.unitsOne,
                            locale
                          ).replace("{count}", num(count))}{" "}
                          · {formatDateTime(t.createdAt, locale)}
                        </span>
                        <StatusBadge tone={TRANSFER_TONE[t.status]}>
                          {labels.transferStatus[t.status]}
                        </StatusBadge>
                        {t.status === "in_transit" && (
                          <div className="ml-auto flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setTransferStatus(t, "cancelled")}
                            >
                              {labels.cancelTransfer}
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => setTransferStatus(t, "received")}
                            >
                              {labels.markReceived}
                            </Button>
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </UnderlineTabsContent>

        <UnderlineTabsContent value="history">
          <Card className="gap-0 py-0">
            <div className="flex items-center gap-2 border-b p-3">
              <NativeSelect
                size="sm"
                aria-label={labels.product}
                value={historyItem}
                onChange={(event) => setHistoryItem(event.currentTarget.value)}
              >
                <NativeSelectOption value="">
                  {labels.product}: *
                </NativeSelectOption>
                {items.map((i) => (
                  <NativeSelectOption key={i.id} value={i.id}>
                    {i.name}
                    {i.variant ? ` · ${i.variant}` : ""}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            {shownMovements.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                {labels.noMovements}
              </p>
            ) : (
              <div className="relative overflow-x-auto">
                <table className="w-full min-w-[40rem] text-sm">
                  <thead className="text-left text-xs text-muted-foreground">
                    <tr className="border-b">
                      <th className="px-4 py-2 font-medium">{labels.when}</th>
                      <th className="px-3 py-2 font-medium">
                        {labels.product}
                      </th>
                      <th className="px-3 py-2 font-medium">
                        {labels.location}
                      </th>
                      <th className="px-3 py-2 font-medium">{labels.reason}</th>
                      <th className="px-3 py-2 text-right font-medium">
                        {labels.change}
                      </th>
                      <th className="px-4 py-2 font-medium">{labels.by}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shownMovements.map((m) => {
                      const item = itemById(m.itemId)
                      return (
                        <tr key={m.id} className="border-b last:border-0">
                          <td className="px-4 py-2 whitespace-nowrap text-muted-foreground">
                            {formatDateTime(m.at, locale)}
                          </td>
                          <td className="px-3 py-2">
                            {item?.name}
                            {item?.variant && (
                              <span className="text-muted-foreground">
                                {" "}
                                · {item.variant}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2">
                            {locationName(m.locationId)}
                          </td>
                          <td className="px-3 py-2">
                            {labels.reasons[m.reason]}
                            {m.note && (
                              <span className="block text-xs text-muted-foreground">
                                {m.note}
                              </span>
                            )}
                          </td>
                          <td
                            className={cn(
                              "px-3 py-2 text-right font-medium tabular-nums",
                              m.delta > 0 ? "text-success" : "text-destructive"
                            )}
                          >
                            {m.delta > 0 ? "+" : ""}
                            {num(m.delta)}
                          </td>
                          <td className="px-4 py-2 text-muted-foreground">
                            {m.by}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </UnderlineTabsContent>
      </UnderlineTabs>

      <AdjustDialog
        item={adjusting}
        locations={locations}
        defaultLocation={locationId ?? locations[0]?.id ?? ""}
        labels={labels}
        locale={locale}
        onClose={() => setAdjusting(null)}
        onSave={(a) => {
          adjust(a)
          setAdjusting(null)
        }}
      />
      <TransferDialog
        open={transferOpen}
        items={items}
        locations={locations}
        labels={labels}
        onClose={() => setTransferOpen(false)}
        onCreate={(from, to, lines) => {
          createTransfer(from, to, lines)
          setTransferOpen(false)
        }}
      />
    </div>
  )
}

function AdjustDialog({
  item,
  locations,
  defaultLocation,
  labels,
  locale,
  onClose,
  onSave,
}: {
  item: InventoryItem | null
  locations: InventoryLocation[]
  defaultLocation: string
  labels: InventoryManagerLabels
  locale: string
  onClose: () => void
  onSave: (adjustment: InventoryAdjustment) => void
}) {
  return (
    <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {item && (
          <AdjustForm
            key={item.id}
            item={item}
            locations={locations}
            defaultLocation={defaultLocation}
            labels={labels}
            locale={locale}
            onCancel={onClose}
            onSave={onSave}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function AdjustForm({
  item,
  locations,
  defaultLocation,
  labels,
  locale,
  onCancel,
  onSave,
}: {
  item: InventoryItem
  locations: InventoryLocation[]
  defaultLocation: string
  labels: InventoryManagerLabels
  locale: string
  onCancel: () => void
  onSave: (adjustment: InventoryAdjustment) => void
}) {
  const [locationId, setLocationId] = React.useState(defaultLocation)
  const [mode, setMode] = React.useState<"add" | "remove" | "set">("add")
  const [quantity, setQuantity] = React.useState(1)
  const [reason, setReason] = React.useState<AdjustmentReason>("received")
  const [note, setNote] = React.useState("")
  const before = (item.stock[locationId] ?? EMPTY).onHand
  const after =
    mode === "add"
      ? before + quantity
      : mode === "remove"
        ? Math.max(0, before - quantity)
        : quantity
  const id = React.useId()
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (after === before) return onCancel()
        onSave({
          itemId: item.id,
          locationId,
          delta: after - before,
          reason,
          note: note.trim() || undefined,
        })
      }}
    >
      <DialogHeader>
        <DialogTitle>{labels.adjustTitle}</DialogTitle>
        <DialogDescription>
          {item.name}
          {item.variant ? ` · ${item.variant}` : ""} —{" "}
          {labels.adjustDescription}
        </DialogDescription>
      </DialogHeader>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={`${id}-loc`}>{labels.location}</FieldLabel>
          <NativeSelect
            id={`${id}-loc`}
            className="w-full"
            value={locationId}
            onChange={(event) => setLocationId(event.currentTarget.value)}
          >
            {locations.map((l) => (
              <NativeSelectOption key={l.id} value={l.id}>
                {l.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor={`${id}-mode`}>{labels.mode}</FieldLabel>
            <NativeSelect
              id={`${id}-mode`}
              className="w-full"
              value={mode}
              onChange={(event) => {
                const next = event.currentTarget.value as typeof mode
                setMode(next)
                if (next === "set") setReason("count")
                if (next === "remove") setReason("damaged")
              }}
            >
              <NativeSelectOption value="add">
                {labels.modeAdd}
              </NativeSelectOption>
              <NativeSelectOption value="remove">
                {labels.modeRemove}
              </NativeSelectOption>
              <NativeSelectOption value="set">
                {labels.modeSet}
              </NativeSelectOption>
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-qty`}>{labels.quantity}</FieldLabel>
            <Input
              id={`${id}-qty`}
              type="number"
              min={0}
              value={quantity}
              onChange={(event) =>
                setQuantity(Math.max(0, Number(event.currentTarget.value) || 0))
              }
            />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor={`${id}-reason`}>{labels.reason}</FieldLabel>
          <NativeSelect
            id={`${id}-reason`}
            className="w-full"
            value={reason}
            onChange={(event) =>
              setReason(event.currentTarget.value as AdjustmentReason)
            }
          >
            {ADJUST_REASONS.map((r) => (
              <NativeSelectOption key={r} value={r}>
                {labels.reasons[r]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-note`}>{labels.note}</FieldLabel>
          <Textarea
            id={`${id}-note`}
            rows={2}
            value={note}
            onChange={(event) => setNote(event.currentTarget.value)}
          />
        </Field>
      </FieldGroup>
      <p
        aria-live="polite"
        className="text-sm text-muted-foreground tabular-nums"
      >
        {labels.preview
          .replace("{before}", formatNumber(before, locale))
          .replace("{after}", formatNumber(after, locale))}
      </p>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button type="submit">{labels.save}</Button>
      </DialogFooter>
    </form>
  )
}

function TransferDialog({
  open,
  items,
  locations,
  labels,
  onClose,
  onCreate,
}: {
  open: boolean
  items: InventoryItem[]
  locations: InventoryLocation[]
  labels: InventoryManagerLabels
  onClose: () => void
  onCreate: (
    from: string,
    to: string,
    lines: InventoryTransfer["lines"]
  ) => void
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-lg">
        {open && (
          <TransferForm
            items={items}
            locations={locations}
            labels={labels}
            onCancel={onClose}
            onCreate={onCreate}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function TransferForm({
  items,
  locations,
  labels,
  onCancel,
  onCreate,
}: {
  items: InventoryItem[]
  locations: InventoryLocation[]
  labels: InventoryManagerLabels
  onCancel: () => void
  onCreate: (
    from: string,
    to: string,
    lines: InventoryTransfer["lines"]
  ) => void
}) {
  const [from, setFrom] = React.useState(locations[0]?.id ?? "")
  const [to, setTo] = React.useState(locations[1]?.id ?? "")
  const [lines, setLines] = React.useState([
    { itemId: items[0]?.id ?? "", quantity: 1 },
  ])
  const id = React.useId()
  const valid =
    from !== to &&
    lines.length > 0 &&
    lines.every((l) => {
      const have = (items.find((i) => i.id === l.itemId)?.stock[from] ?? EMPTY)
        .onHand
      return l.quantity > 0 && l.quantity <= have
    })
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (valid) onCreate(from, to, lines)
      }}
    >
      <DialogHeader>
        <DialogTitle>{labels.transferTitle}</DialogTitle>
      </DialogHeader>
      <div className="grid grid-cols-2 gap-3">
        <Field>
          <FieldLabel htmlFor={`${id}-from`}>{labels.from}</FieldLabel>
          <NativeSelect
            id={`${id}-from`}
            className="w-full"
            value={from}
            onChange={(event) => setFrom(event.currentTarget.value)}
          >
            {locations.map((l) => (
              <NativeSelectOption key={l.id} value={l.id}>
                {l.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-to`}>{labels.to}</FieldLabel>
          <NativeSelect
            id={`${id}-to`}
            className="w-full"
            value={to}
            aria-invalid={from === to}
            onChange={(event) => setTo(event.currentTarget.value)}
          >
            {locations.map((l) => (
              <NativeSelectOption key={l.id} value={l.id}>
                {l.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
      </div>
      <ul className="flex flex-col gap-2">
        {lines.map((line, index) => {
          const have = (
            items.find((i) => i.id === line.itemId)?.stock[from] ?? EMPTY
          ).onHand
          return (
            <li key={index} className="flex items-center gap-2">
              <NativeSelect
                aria-label={labels.product}
                className="min-w-0 flex-1"
                value={line.itemId}
                onChange={(event) => {
                  const itemId = event.currentTarget.value
                  setLines(
                    lines.map((l, i) => (i === index ? { ...l, itemId } : l))
                  )
                }}
              >
                {items.map((i) => (
                  <NativeSelectOption key={i.id} value={i.id}>
                    {i.name}
                    {i.variant ? ` · ${i.variant}` : ""}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              <Input
                type="number"
                min={1}
                max={have}
                aria-label={labels.quantity}
                aria-invalid={line.quantity > have}
                className="w-20"
                value={line.quantity}
                onChange={(event) => {
                  const quantity = Number(event.currentTarget.value) || 0
                  setLines(
                    lines.map((l, i) => (i === index ? { ...l, quantity } : l))
                  )
                }}
              />
              <span className="w-12 text-xs text-muted-foreground tabular-nums">
                / {have}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={lines.length === 1}
                onClick={() => setLines(lines.filter((_, i) => i !== index))}
              >
                <Trash2Icon />
                <span className="sr-only">{labels.removeLine}</span>
              </Button>
            </li>
          )
        })}
      </ul>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() =>
          setLines([...lines, { itemId: items[0]?.id ?? "", quantity: 1 }])
        }
      >
        <PlusIcon /> {labels.addLine}
      </Button>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button type="submit" disabled={!valid}>
          {labels.createTransfer}
        </Button>
      </DialogFooter>
    </form>
  )
}
