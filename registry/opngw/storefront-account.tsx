"use client"

import * as React from "react"
import {
  CalendarClockIcon,
  CreditCardIcon,
  LogOutIcon,
  MapPinIcon,
  PackageIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  RefreshCwIcon,
  RepeatIcon,
  SkipForwardIcon,
  StarIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react"

import {
  formatDate,
  formatMoney,
  type MoneyFormat,
  pluralLabel,
} from "@/components/opngw/commerce-format"
import { StatusBadge, type Tone } from "@/components/opngw/status-badge"
import { AddressBlock } from "@/components/opngw/order-confirmation"
import type { CheckoutAddress } from "@/components/opngw/storefront-checkout"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

/** The texts of the account pages; `{count}`, `{number}`, `{date}`, `{last4}`, `{month}`, `{year}`. */
export interface StorefrontAccountLabels {
  account: string
  greeting: string
  signOut: string
  navOrders: string
  navAddresses: string
  navPayments: string
  navSubscriptions: string
  navProfile: string
  orders: string
  ordersEmpty: string
  order: string
  placedOn: string
  items: string
  /** `items` when the count is singular. */
  itemsOne?: string
  total: string
  view: string
  reorder: string
  track: string
  all: string
  orderStatus: Record<AccountOrderStatus, string>
  addresses: string
  addAddress: string
  editAddress: string
  edit: string
  delete: string
  setDefault: string
  default: string
  save: string
  cancel: string
  firstName: string
  lastName: string
  address1: string
  address2: string
  postalCode: string
  city: string
  country: string
  phone: string
  required: string
  payments: string
  addPayment: string
  expires: string
  expired: string
  cardEnding: string
  remove: string
  removeTitle: string
  removeDescription: string
  subscriptions: string
  subscriptionsEmpty: string
  every: string
  nextDelivery: string
  pause: string
  resume: string
  skip: string
  skipped: string
  cancelSubscription: string
  cancelTitle: string
  cancelDescription: string
  cancelReason: string
  keep: string
  confirmCancel: string
  frequency: string
  subscriptionStatus: Record<AccountSubscription["status"], string>
  reasons: string[]
}

export type AccountOrderStatus =
  "processing" | "shipped" | "delivered" | "cancelled" | "returned"

export const STOREFRONT_ACCOUNT_LABELS: StorefrontAccountLabels = {
  account: "Account",
  greeting: "Hi, {name}",
  signOut: "Sign out",
  navOrders: "Orders",
  navAddresses: "Addresses",
  navPayments: "Payment methods",
  navSubscriptions: "Subscriptions",
  navProfile: "Profile",
  orders: "Orders",
  ordersEmpty: "You haven't placed any orders yet.",
  order: "Order {number}",
  placedOn: "Placed {date}",
  items: "{count} items",
  itemsOne: "{count} item",
  total: "Total",
  view: "View order",
  reorder: "Buy again",
  track: "Track",
  all: "All",
  orderStatus: {
    processing: "Processing",
    shipped: "Shipped",
    delivered: "Delivered",
    cancelled: "Cancelled",
    returned: "Returned",
  },
  addresses: "Addresses",
  addAddress: "Add address",
  editAddress: "Edit address",
  edit: "Edit",
  delete: "Delete",
  setDefault: "Set as default",
  default: "Default",
  save: "Save",
  cancel: "Cancel",
  firstName: "First name",
  lastName: "Last name",
  address1: "Address",
  address2: "Apartment, suite (optional)",
  postalCode: "Postal code",
  city: "City",
  country: "Country",
  phone: "Phone (optional)",
  required: "Required",
  payments: "Payment methods",
  addPayment: "Add payment method",
  expires: "Expires {month}/{year}",
  expired: "Expired",
  cardEnding: "{brand} ending in {last4}",
  remove: "Remove",
  removeTitle: "Remove this payment method?",
  removeDescription: "Subscriptions using it will ask for another one.",
  subscriptions: "Subscriptions",
  subscriptionsEmpty: "No subscriptions.",
  every: "Every {interval}",
  nextDelivery: "Next delivery {date}",
  pause: "Pause",
  resume: "Resume",
  skip: "Skip next",
  skipped: "Next delivery skipped",
  cancelSubscription: "Cancel subscription",
  cancelTitle: "Cancel this subscription?",
  cancelDescription: "Tell us why, so we can do better.",
  cancelReason: "Reason",
  keep: "Keep subscription",
  confirmCancel: "Cancel subscription",
  frequency: "Delivery frequency",
  subscriptionStatus: {
    active: "Active",
    paused: "Paused",
    cancelled: "Cancelled",
  },
  reasons: [
    "I have too much",
    "It's too expensive",
    "I want a different product",
    "Delivery problems",
    "Other",
  ],
}

type AccountLabelsProp = Partial<
  Omit<StorefrontAccountLabels, "orderStatus" | "subscriptionStatus">
> & {
  orderStatus?: Partial<StorefrontAccountLabels["orderStatus"]>
  subscriptionStatus?: Partial<StorefrontAccountLabels["subscriptionStatus"]>
}

function useLabels(custom?: AccountLabelsProp): StorefrontAccountLabels {
  return {
    ...STOREFRONT_ACCOUNT_LABELS,
    ...custom,
    orderStatus: {
      ...STOREFRONT_ACCOUNT_LABELS.orderStatus,
      ...custom?.orderStatus,
    },
    subscriptionStatus: {
      ...STOREFRONT_ACCOUNT_LABELS.subscriptionStatus,
      ...custom?.subscriptionStatus,
    },
  }
}

/** The sections of the account area. */
export type AccountSection =
  "orders" | "addresses" | "payments" | "subscriptions" | "profile"

/**
 * The frame of a customer account: a greeting, the section navigation (a `sidebar` beside the
 * content, or `tabs` above it, scrolling sideways on phones) and Sign out.
 */
export function AccountLayout({
  name,
  section,
  onSectionChange,
  sections = ["orders", "subscriptions", "addresses", "payments"],
  onSignOut,
  layout = "sidebar",
  labels: custom,
  className,
  children,
}: {
  name: string
  section: AccountSection
  onSectionChange: (section: AccountSection) => void
  sections?: AccountSection[]
  onSignOut?: () => void
  layout?: "sidebar" | "tabs"
  labels?: AccountLabelsProp
  className?: string
  children: React.ReactNode
}) {
  const labels = useLabels(custom)
  const meta: Record<
    AccountSection,
    { label: string; icon: React.ElementType }
  > = {
    orders: { label: labels.navOrders, icon: PackageIcon },
    addresses: { label: labels.navAddresses, icon: MapPinIcon },
    payments: { label: labels.navPayments, icon: CreditCardIcon },
    subscriptions: { label: labels.navSubscriptions, icon: RepeatIcon },
    profile: { label: labels.navProfile, icon: UserIcon },
  }
  const nav = (
    <nav aria-label={labels.account} className="min-w-0">
      <ul
        className={cn(
          layout === "sidebar"
            ? "flex gap-1 overflow-x-auto md:flex-col"
            : "flex gap-1 overflow-x-auto border-b"
        )}
      >
        {sections.map((s) => {
          const Icon = meta[s].icon
          const on = s === section
          return (
            <li key={s}>
              <button
                type="button"
                aria-current={on ? "page" : undefined}
                onClick={() => onSectionChange(s)}
                className={cn(
                  "flex w-full items-center gap-2 text-sm whitespace-nowrap transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  layout === "sidebar"
                    ? cn(
                        "rounded-lg px-3 py-2",
                        on
                          ? "bg-muted font-medium"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                      )
                    : cn(
                        "-mb-px border-b-2 px-3 py-2",
                        on
                          ? "border-foreground font-medium"
                          : "border-transparent text-muted-foreground hover:text-foreground"
                      )
                )}
              >
                <Icon aria-hidden className="size-4" />
                {meta[s].label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
  return (
    <div
      data-slot="storefront-account"
      className={cn("flex flex-col gap-6", className)}
    >
      <header className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm text-muted-foreground">{labels.account}</p>
          <h1 className="text-2xl font-semibold tracking-tight">
            {labels.greeting.replace("{name}", name)}
          </h1>
        </div>
        {onSignOut && (
          <Button variant="ghost" size="sm" onClick={onSignOut}>
            <LogOutIcon />
            {labels.signOut}
          </Button>
        )}
      </header>
      <div
        className={cn(
          "grid grid-cols-1 gap-6",
          layout === "sidebar" && "md:grid-cols-[13rem_minmax(0,1fr)]"
        )}
      >
        {nav}
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  )
}

/** An order in the customer's history; money in cents. */
export interface AccountOrder {
  id: string
  number: string
  /** ISO date. */
  date: string
  status: AccountOrderStatus
  total: number
  itemCount: number
  images: string[]
}

const ORDER_TONE: Record<AccountOrderStatus, Tone> = {
  processing: "info",
  shipped: "warning",
  delivered: "success",
  cancelled: "neutral",
  returned: "neutral",
}

/**
 * The customer's orders: filter chips by status, then cards with number, date, status,
 * thumbnails, item count and total, and View, Track (while shipped) and Buy again.
 */
export function AccountOrders({
  orders,
  onView,
  onTrack,
  onReorder,
  locale,
  currency,
  labels: custom,
  className,
}: MoneyFormat & {
  orders: AccountOrder[]
  onView?: (orderId: string) => void
  onTrack?: (orderId: string) => void
  onReorder?: (orderId: string) => void
  labels?: AccountLabelsProp
  className?: string
}) {
  const labels = useLabels(custom)
  const [filter, setFilter] = React.useState<AccountOrderStatus | "all">("all")
  const statuses = [...new Set(orders.map((o) => o.status))]
  const list = orders.filter((o) => filter === "all" || o.status === filter)
  return (
    <section
      aria-label={labels.orders}
      className={cn("flex flex-col gap-4", className)}
    >
      <h2 className="text-lg font-semibold">{labels.orders}</h2>
      {orders.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          {labels.ordersEmpty}
        </p>
      ) : (
        <>
          <div role="group" className="flex flex-wrap gap-2">
            {(["all", ...statuses] as const).map((s) => (
              <Button
                key={s}
                size="sm"
                variant={filter === s ? "secondary" : "outline"}
                aria-pressed={filter === s}
                onClick={() => setFilter(s)}
              >
                {s === "all" ? labels.all : labels.orderStatus[s]}
              </Button>
            ))}
          </div>
          <ul className="flex flex-col gap-3">
            {list.map((o) => (
              <li
                key={o.id}
                className="flex flex-col gap-3 rounded-xl border p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">
                      {labels.order.replace("{number}", o.number)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {labels.placedOn.replace(
                        "{date}",
                        formatDate(o.date, locale)
                      )}
                    </p>
                  </div>
                  <StatusBadge
                    tone={ORDER_TONE[o.status]}
                    pulse={o.status === "shipped"}
                  >
                    {labels.orderStatus[o.status]}
                  </StatusBadge>
                </div>
                <div className="flex items-center gap-2">
                  {o.images.slice(0, 4).map((src) => (
                    <span
                      key={src}
                      className="size-12 overflow-hidden rounded-lg bg-muted"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt=""
                        className="size-full object-cover"
                      />
                    </span>
                  ))}
                  {o.images.length > 4 && (
                    <span className="text-xs text-muted-foreground">
                      +{o.images.length - 4}
                    </span>
                  )}
                  <span className="ml-auto text-right text-sm">
                    <span className="block text-xs text-muted-foreground">
                      {pluralLabel(
                        o.itemCount,
                        labels.items,
                        labels.itemsOne,
                        locale
                      ).replace("{count}", String(o.itemCount))}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatMoney(o.total, { locale, currency })}
                    </span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {onView && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onView(o.id)}
                    >
                      {labels.view}
                    </Button>
                  )}
                  {onTrack && o.status === "shipped" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onTrack(o.id)}
                    >
                      {labels.track}
                    </Button>
                  )}
                  {onReorder && o.status !== "processing" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onReorder(o.id)}
                    >
                      <RefreshCwIcon />
                      {labels.reorder}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

/** A saved address. */
export interface SavedAddress extends CheckoutAddress {
  id: string
  isDefault?: boolean
}

/**
 * The saved addresses as cards with Edit, Delete and Set as default; Add and Edit open a form in
 * a dialog that validates the required fields and calls `onSave` (no `id` for a new one).
 */
export function AccountAddresses({
  addresses,
  countries,
  onSave,
  onDelete,
  onSetDefault,
  labels: custom,
  className,
}: {
  addresses: SavedAddress[]
  countries: { code: string; name: string }[]
  onSave: (address: Omit<SavedAddress, "id"> & { id?: string }) => void
  onDelete: (id: string) => void
  onSetDefault: (id: string) => void
  labels?: AccountLabelsProp
  className?: string
}) {
  const labels = useLabels(custom)
  const [editing, setEditing] = React.useState<SavedAddress | "new" | null>(
    null
  )
  const [errors, setErrors] = React.useState<string[]>([])
  const id = React.useId()
  const current = editing === "new" ? undefined : (editing ?? undefined)
  const name = (code: string) =>
    countries.find((c) => c.code === code)?.name ?? code
  const field = (
    key: keyof CheckoutAddress,
    label: string,
    wide = false,
    auto?: string
  ) => (
    <label
      className={cn(
        "flex flex-col gap-1 text-xs text-muted-foreground",
        wide && "col-span-2"
      )}
    >
      {label}
      <input
        name={key}
        defaultValue={(current?.[key] as string | undefined) ?? ""}
        autoComplete={auto}
        aria-invalid={errors.includes(key) || undefined}
        className="h-9 rounded-lg border bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive"
      />
      {errors.includes(key) && (
        <span className="text-destructive">{labels.required}</span>
      )}
    </label>
  )
  return (
    <section
      aria-label={labels.addresses}
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{labels.addresses}</h2>
        <Button
          size="sm"
          onClick={() => {
            setErrors([])
            setEditing("new")
          }}
        >
          <PlusIcon />
          {labels.addAddress}
        </Button>
      </div>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {addresses.map((a) => (
          <li
            key={a.id}
            className={cn(
              "flex flex-col gap-3 rounded-xl border p-4",
              a.isDefault && "border-primary/50"
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <AddressBlock address={a} countryName={name(a.country)} />
              {a.isDefault && (
                <Badge variant="secondary">{labels.default}</Badge>
              )}
            </div>
            <div className="mt-auto flex flex-wrap gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setErrors([])
                  setEditing(a)
                }}
              >
                {labels.edit}
              </Button>
              {!a.isDefault && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSetDefault(a.id)}
                  >
                    {labels.setDefault}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => onDelete(a.id)}
                  >
                    {labels.delete}
                  </Button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
      <Dialog
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing === "new" ? labels.addAddress : labels.editAddress}
            </DialogTitle>
          </DialogHeader>
          <form
            id={id}
            key={current?.id ?? "new"}
            noValidate
            className="grid grid-cols-2 gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              const f = new FormData(e.currentTarget)
              const v = (k: string) => String(f.get(k) ?? "").trim()
              const missing = [
                "firstName",
                "lastName",
                "address1",
                "postalCode",
                "city",
              ].filter((k) => !v(k))
              setErrors(missing)
              if (missing.length) return
              onSave({
                id: current?.id,
                isDefault: current?.isDefault ?? addresses.length === 0,
                firstName: v("firstName"),
                lastName: v("lastName"),
                address1: v("address1"),
                address2: v("address2") || undefined,
                postalCode: v("postalCode"),
                city: v("city"),
                country: v("country"),
                phone: v("phone") || undefined,
              })
              setEditing(null)
            }}
          >
            {field("firstName", labels.firstName, false, "given-name")}
            {field("lastName", labels.lastName, false, "family-name")}
            {field("address1", labels.address1, true, "address-line1")}
            {field("address2", labels.address2, true, "address-line2")}
            {field("postalCode", labels.postalCode, false, "postal-code")}
            {field("city", labels.city, false, "address-level2")}
            <label className="col-span-2 flex flex-col gap-1 text-xs text-muted-foreground">
              {labels.country}
              <select
                name="country"
                defaultValue={current?.country ?? countries[0]?.code}
                className="h-9 rounded-lg border bg-background px-2 text-sm text-foreground"
              >
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            {field("phone", labels.phone, true, "tel")}
          </form>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              {labels.cancel}
            </Button>
            <Button type="submit" form={id}>
              {labels.save}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}

/** A saved card or wallet. */
export interface SavedPaymentMethod {
  id: string
  /** e.g. "Visa", "Mastercard", "PayPal". */
  brand: string
  last4?: string
  /** A wallet's account, e.g. an email. */
  account?: string
  expMonth?: number
  expYear?: number
  isDefault?: boolean
}

/**
 * Saved payment methods: brand, last four digits, expiry (expired ones flagged against `today`),
 * the default badge, Set as default and Remove (confirmed). `addForm` is shown in a dialog
 * behind "Add payment method", e.g. a CardInput.
 */
export function AccountPaymentMethods({
  methods,
  onRemove,
  onSetDefault,
  addForm,
  today,
  labels: custom,
  className,
}: {
  methods: SavedPaymentMethod[]
  onRemove: (id: string) => void
  onSetDefault: (id: string) => void
  /** The add form; gets a close callback. */
  addForm?: (close: () => void) => React.ReactNode
  /** ISO date of "today" for the expiry check (stable on server and client). */
  today: string
  labels?: AccountLabelsProp
  className?: string
}) {
  const labels = useLabels(custom)
  const [adding, setAdding] = React.useState(false)
  const [removing, setRemoving] = React.useState<SavedPaymentMethod | null>(
    null
  )
  const [y, m] = today.split("-").map(Number) as [number, number]
  const expired = (pm: SavedPaymentMethod) =>
    pm.expYear !== undefined &&
    pm.expMonth !== undefined &&
    (pm.expYear < y || (pm.expYear === y && pm.expMonth < m))
  const title = (pm: SavedPaymentMethod) =>
    pm.last4
      ? labels.cardEnding
          .replace("{brand}", pm.brand)
          .replace("{last4}", pm.last4)
      : `${pm.brand}${pm.account ? ` · ${pm.account}` : ""}`
  return (
    <section
      aria-label={labels.payments}
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{labels.payments}</h2>
        {addForm && (
          <Button size="sm" onClick={() => setAdding(true)}>
            <PlusIcon />
            {labels.addPayment}
          </Button>
        )}
      </div>
      <ul className="flex flex-col divide-y rounded-xl border">
        {methods.map((pm) => (
          <li key={pm.id} className="flex flex-wrap items-center gap-3 p-4">
            <span className="flex h-8 w-12 items-center justify-center rounded-md border bg-muted text-[10px] font-bold tracking-wide uppercase">
              {pm.brand.slice(0, 4)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{title(pm)}</p>
              {pm.expMonth !== undefined && (
                <p
                  className={cn(
                    "text-xs",
                    expired(pm) ? "text-destructive" : "text-muted-foreground"
                  )}
                >
                  {expired(pm)
                    ? labels.expired
                    : labels.expires
                        .replace(
                          "{month}",
                          String(pm.expMonth).padStart(2, "0")
                        )
                        .replace("{year}", String(pm.expYear).slice(-2))}
                </p>
              )}
            </div>
            {pm.isDefault ? (
              <Badge variant="secondary">
                <StarIcon className="fill-current" />
                {labels.default}
              </Badge>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onSetDefault(pm.id)}
              >
                {labels.setDefault}
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`${labels.remove}: ${title(pm)}`}
              onClick={() => setRemoving(pm)}
            >
              <Trash2Icon />
            </Button>
          </li>
        ))}
      </ul>
      {addForm && (
        <Dialog open={adding} onOpenChange={setAdding}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{labels.addPayment}</DialogTitle>
            </DialogHeader>
            {addForm(() => setAdding(false))}
          </DialogContent>
        </Dialog>
      )}
      <Dialog
        open={removing !== null}
        onOpenChange={(o) => !o && setRemoving(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{labels.removeTitle}</DialogTitle>
            <DialogDescription>
              {removing && title(removing)}. {labels.removeDescription}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoving(null)}>
              {labels.cancel}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (removing) onRemove(removing.id)
                setRemoving(null)
              }}
            >
              {labels.remove}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}

/** A customer's subscription; money in cents. */
export interface AccountSubscription {
  id: string
  product: string
  image?: string
  variant?: string
  quantity: number
  price: number
  /** Formatted interval, e.g. "4 weeks". */
  interval: string
  /** ISO date of the next delivery. */
  nextDate?: string
  status: "active" | "paused" | "cancelled"
  skipped?: boolean
}

/**
 * The customer's subscriptions: product, quantity, price and interval, next delivery, status,
 * a frequency select (`intervals`), Pause/Resume, Skip next and Cancel (a dialog asking for a
 * reason).
 */
export function AccountSubscriptions({
  subscriptions,
  intervals,
  onIntervalChange,
  onPause,
  onResume,
  onSkip,
  onCancel,
  locale,
  currency,
  labels: custom,
  className,
}: MoneyFormat & {
  subscriptions: AccountSubscription[]
  /** Choosable intervals (formatted). */
  intervals?: string[]
  onIntervalChange?: (id: string, interval: string) => void
  onPause: (id: string) => void
  onResume: (id: string) => void
  onSkip: (id: string) => void
  onCancel: (id: string, reason: string) => void
  labels?: AccountLabelsProp
  className?: string
}) {
  const labels = useLabels(custom)
  const [cancelling, setCancelling] =
    React.useState<AccountSubscription | null>(null)
  const [reason, setReason] = React.useState(labels.reasons[0] ?? "")
  const tone: Record<AccountSubscription["status"], Tone> = {
    active: "success",
    paused: "warning",
    cancelled: "neutral",
  }
  return (
    <section
      aria-label={labels.subscriptions}
      className={cn("flex flex-col gap-4", className)}
    >
      <h2 className="text-lg font-semibold">{labels.subscriptions}</h2>
      {subscriptions.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {labels.subscriptionsEmpty}
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {subscriptions.map((s) => (
          <li
            key={s.id}
            className={cn(
              "flex flex-col gap-3 rounded-xl border p-4",
              s.status === "cancelled" && "opacity-60"
            )}
          >
            <div className="flex items-start gap-3">
              <span className="size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                {s.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={s.image}
                    alt=""
                    className="size-full object-cover"
                  />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{s.product}</p>
                  <StatusBadge tone={tone[s.status]}>
                    {labels.subscriptionStatus[s.status]}
                  </StatusBadge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {[
                    s.variant,
                    `× ${s.quantity}`,
                    labels.every.replace("{interval}", s.interval),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <p className="text-sm font-semibold tabular-nums">
                  {formatMoney(s.price * s.quantity, { locale, currency })}
                </p>
              </div>
            </div>
            {s.status !== "cancelled" && (
              <>
                {s.nextDate && s.status === "active" && (
                  <p className="flex items-center gap-2 text-sm">
                    <CalendarClockIcon
                      aria-hidden
                      className="size-4 text-muted-foreground"
                    />
                    {s.skipped
                      ? labels.skipped
                      : labels.nextDelivery.replace(
                          "{date}",
                          formatDate(s.nextDate, locale, {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })
                        )}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  {intervals && onIntervalChange && (
                    <select
                      aria-label={labels.frequency}
                      value={s.interval}
                      onChange={(e) => onIntervalChange(s.id, e.target.value)}
                      className="h-7 rounded-lg border bg-background px-2 text-sm"
                    >
                      {intervals.map((i) => (
                        <option key={i} value={i}>
                          {labels.every.replace("{interval}", i)}
                        </option>
                      ))}
                    </select>
                  )}
                  {s.status === "active" ? (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPause(s.id)}
                      >
                        <PauseIcon />
                        {labels.pause}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={s.skipped}
                        onClick={() => onSkip(s.id)}
                      >
                        <SkipForwardIcon />
                        {labels.skip}
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onResume(s.id)}
                    >
                      <PlayIcon />
                      {labels.resume}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => setCancelling(s)}
                  >
                    {labels.cancelSubscription}
                  </Button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
      <Dialog
        open={cancelling !== null}
        onOpenChange={(o) => !o && setCancelling(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{labels.cancelTitle}</DialogTitle>
            <DialogDescription>{labels.cancelDescription}</DialogDescription>
          </DialogHeader>
          <fieldset className="flex flex-col gap-2">
            <legend className="sr-only">{labels.cancelReason}</legend>
            {labels.reasons.map((r) => (
              <label key={r} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="reason"
                  checked={reason === r}
                  onChange={() => setReason(r)}
                  className="size-4 accent-primary"
                />
                {r}
              </label>
            ))}
          </fieldset>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelling(null)}>
              {labels.keep}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (cancelling) onCancel(cancelling.id, reason)
                setCancelling(null)
              }}
            >
              {labels.confirmCancel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}
