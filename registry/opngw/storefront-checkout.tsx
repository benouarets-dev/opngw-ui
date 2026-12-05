"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronDownIcon,
  LockIcon,
  ShoppingBagIcon,
} from "lucide-react"

import type { StorefrontCartLine } from "@/components/opngw/cart-drawer"
import {
  formatMoney,
  type MoneyFormat,
} from "@/components/opngw/commerce-format"
import {
  GiftCardInput,
  type AppliedCode,
  type ApplyCodeResult,
} from "@/components/opngw/gift-card-input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

/** A postal address of the checkout. */
export interface CheckoutAddress {
  firstName: string
  lastName: string
  company?: string
  address1: string
  address2?: string
  postalCode: string
  city: string
  region?: string
  /** ISO 3166-1 alpha-2. */
  country: string
  phone?: string
}

/** A delivery option; `price` in cents (0 is free). */
export interface ShippingRate {
  id: string
  label: string
  description?: string
  price: number
  /** e.g. "2–4 business days". */
  eta?: string
}

/** A payment method; `content` is shown when chosen (card fields, a redirect note). */
export interface CheckoutPaymentOption {
  id: string
  label: string
  description?: string
  /** Brand marks on the right. */
  icon?: React.ReactNode
  content?: React.ReactNode
}

/** What the checkout submits. */
export interface CheckoutData {
  email: string
  marketing: boolean
  shipping: CheckoutAddress
  billingSameAsShipping: boolean
  billing?: CheckoutAddress
  shippingRateId: string
  paymentId: string
  saveInfo: boolean
}

/** The address field slot: render your own autocomplete in place of the street field. */
export interface AddressAutocompleteProps {
  id: string
  value: string
  onValueChange: (value: string) => void
  /** Fills the other fields from a chosen suggestion. */
  onSelect: (address: Partial<CheckoutAddress>) => void
  "aria-invalid"?: boolean
  placeholder: string
}

/** The texts of the checkout; `{count}`, `{total}` and `{step}` are filled in. */
export interface StorefrontCheckoutLabels {
  express: string
  orPayBelow: string
  contact: string
  email: string
  marketing: string
  delivery: string
  shippingAddress: string
  firstName: string
  lastName: string
  company: string
  address1: string
  address1Placeholder: string
  address2: string
  postalCode: string
  city: string
  region: string
  country: string
  phone: string
  saveInfo: string
  shippingMethod: string
  free: string
  payment: string
  paymentNote: string
  billingSame: string
  billingAddress: string
  continueToShipping: string
  continueToPayment: string
  pay: string
  paying: string
  back: string
  change: string
  stepInformation: string
  stepShipping: string
  stepPayment: string
  steps: string
  reviewContact: string
  reviewShipTo: string
  reviewMethod: string
  required: string
  invalidEmail: string
  summary: string
  showSummary: string
  hideSummary: string
  subtotal: string
  shipping: string
  shippingLater: string
  taxes: string
  discount: string
  total: string
  quantity: string
  secure: string
}

export const STOREFRONT_CHECKOUT_LABELS: StorefrontCheckoutLabels = {
  express: "Express checkout",
  orPayBelow: "or",
  contact: "Contact",
  email: "Email",
  marketing: "Email me with news and offers",
  delivery: "Delivery",
  shippingAddress: "Shipping address",
  firstName: "First name",
  lastName: "Last name",
  company: "Company (optional)",
  address1: "Address",
  address1Placeholder: "Street and house number",
  address2: "Apartment, suite, etc. (optional)",
  postalCode: "Postal code",
  city: "City",
  region: "State / region",
  country: "Country",
  phone: "Phone (optional)",
  saveInfo: "Save this information for next time",
  shippingMethod: "Shipping method",
  free: "Free",
  payment: "Payment",
  paymentNote: "All transactions are secure and encrypted.",
  billingSame: "Billing address same as shipping",
  billingAddress: "Billing address",
  continueToShipping: "Continue to shipping",
  continueToPayment: "Continue to payment",
  pay: "Pay {total}",
  paying: "Processing…",
  back: "Back",
  change: "Change",
  stepInformation: "Information",
  stepShipping: "Shipping",
  stepPayment: "Payment",
  steps: "Checkout steps",
  reviewContact: "Contact",
  reviewShipTo: "Ship to",
  reviewMethod: "Method",
  required: "Required",
  invalidEmail: "Enter a valid email",
  summary: "Order summary",
  showSummary: "Show order summary",
  hideSummary: "Hide order summary",
  subtotal: "Subtotal",
  shipping: "Shipping",
  shippingLater: "Calculated at the next step",
  taxes: "Estimated taxes",
  discount: "Discount",
  total: "Total",
  quantity: "Quantity",
  secure: "Secure checkout",
}

/** The money of an order: subtotal, discounts, shipping, tax and total in cents. */
export function orderTotals({
  lines,
  applied = [],
  shipping,
  taxRate = 0,
}: {
  lines: StorefrontCartLine[]
  applied?: AppliedCode[]
  shipping?: number | null
  /** e.g. 0.08 for 8 % on top of the discounted subtotal. */
  taxRate?: number
}) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0)
  const discount = applied
    .filter((a) => a.kind === "discount")
    .reduce((s, a) => s + a.amount, 0)
  const gift = applied
    .filter((a) => a.kind === "gift-card")
    .reduce((s, a) => s + a.amount, 0)
  const taxable = Math.max(0, subtotal - discount)
  const tax = Math.round(taxable * taxRate)
  const total = Math.max(0, taxable + (shipping ?? 0) + tax - gift)
  return { subtotal, discount, gift, tax, shipping: shipping ?? null, total }
}

/**
 * The order summary of a checkout: lines with image, quantity badge and price, the discount and
 * gift card field, then subtotal, discounts, shipping (or "Calculated at the next step"), taxes
 * and the total. On phones it collapses behind "Show order summary" with the total.
 */
export function OrderSummary({
  lines,
  applied = [],
  onApplyCode,
  onRemoveCode,
  shipping,
  taxRate,
  collapsible = true,
  locale,
  currency,
  labels: custom,
  className,
}: MoneyFormat & {
  lines: StorefrontCartLine[]
  applied?: AppliedCode[]
  onApplyCode?: (code: string) => Promise<ApplyCodeResult> | ApplyCodeResult
  onRemoveCode?: (code: string) => void
  /** In cents; `null`/undefined before a method is chosen. */
  shipping?: number | null
  taxRate?: number
  /** Collapses on small screens. */
  collapsible?: boolean
  labels?: Partial<StorefrontCheckoutLabels>
  className?: string
}) {
  const labels = { ...STOREFRONT_CHECKOUT_LABELS, ...custom }
  const [open, setOpen] = React.useState(false)
  const id = React.useId()
  const money = (c: number) => formatMoney(c, { locale, currency })
  const t = orderTotals({ lines, applied, shipping, taxRate })
  const row = (
    label: React.ReactNode,
    value: React.ReactNode,
    strong = false
  ) => (
    <div
      className={cn(
        "flex justify-between gap-4",
        strong ? "text-base font-semibold" : "text-sm"
      )}
    >
      <dt className={strong ? undefined : "text-muted-foreground"}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )
  return (
    <section
      data-slot="order-summary"
      aria-label={labels.summary}
      className={cn("flex flex-col", className)}
    >
      {collapsible && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "flex items-center justify-between gap-2 py-3 text-sm lg:hidden",
            open && "border-b"
          )}
        >
          <span className="flex items-center gap-2 text-primary">
            <ShoppingBagIcon aria-hidden className="size-4" />
            {open ? labels.hideSummary : labels.showSummary}
            <ChevronDownIcon
              aria-hidden
              className={cn("size-4 transition", open && "rotate-180")}
            />
          </span>
          <span className="text-base font-semibold tabular-nums">
            {money(t.total)}
          </span>
        </button>
      )}
      <div
        id={id}
        className={cn(
          "flex flex-col gap-5 pt-4",
          collapsible && !open && "max-lg:hidden"
        )}
      >
        <ul className="flex flex-col gap-3">
          {lines.map((l) => (
            <li key={l.id} className="flex items-center gap-3">
              <div className="relative size-16 shrink-0">
                <div className="size-full overflow-hidden rounded-lg border bg-muted">
                  {l.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={l.image}
                      alt=""
                      className="size-full object-cover"
                    />
                  )}
                </div>
                <span
                  aria-label={`${labels.quantity}: ${l.quantity}`}
                  className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-foreground/80 text-xs text-background tabular-nums"
                >
                  {l.quantity}
                </span>
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="truncate font-medium">{l.name}</p>
                {l.variant && (
                  <p className="text-xs text-muted-foreground">{l.variant}</p>
                )}
              </div>
              <span className="text-sm tabular-nums">
                {money(l.price * l.quantity)}
              </span>
            </li>
          ))}
        </ul>
        {onApplyCode && onRemoveCode && (
          <GiftCardInput
            applied={applied}
            onApply={onApplyCode}
            onRemove={onRemoveCode}
            locale={locale}
            currency={currency}
            variant="collapsible"
          />
        )}
        <dl className="flex flex-col gap-2">
          {row(labels.subtotal, money(t.subtotal))}
          {applied
            .filter((a) => a.kind === "discount")
            .map((a) => (
              <React.Fragment key={a.code}>
                {row(
                  `${labels.discount} (${a.code})`,
                  <span className="text-success">−{money(a.amount)}</span>
                )}
              </React.Fragment>
            ))}
          {row(
            labels.shipping,
            t.shipping === null ? (
              <span className="text-xs text-muted-foreground">
                {labels.shippingLater}
              </span>
            ) : t.shipping === 0 ? (
              labels.free
            ) : (
              money(t.shipping)
            )
          )}
          {taxRate ? row(labels.taxes, money(t.tax)) : null}
          {applied
            .filter((a) => a.kind === "gift-card")
            .map((a) => (
              <React.Fragment key={a.code}>
                {row(
                  `•••• ${a.code.replace(/\s/g, "").slice(-4)}`,
                  <span className="text-success">−{money(a.amount)}</span>
                )}
              </React.Fragment>
            ))}
          <div className="my-1 border-t" />
          {row(
            labels.total,
            <span>
              <span className="mr-1 text-xs font-normal text-muted-foreground">
                {currency}
              </span>
              {money(t.total)}
            </span>,
            true
          )}
        </dl>
      </div>
    </section>
  )
}

const EMPTY_ADDRESS: CheckoutAddress = {
  firstName: "",
  lastName: "",
  address1: "",
  postalCode: "",
  city: "",
  country: "",
}

type Step = "information" | "shipping" | "payment"

/**
 * A storefront checkout in two variants: `one-page` (contact, delivery, shipping method and
 * payment as numbered sections with one Pay button) and `multi-step` (Information → Shipping →
 * Payment with a breadcrumb, review rows with Change links and Back). Both have an express
 * checkout slot (`express`, e.g. wallet buttons) with an "or" divider, an address autocomplete
 * slot (`addressAutocomplete` renders in place of the street field), billing same as shipping,
 * validation with messages, and the order summary beside the form (collapsed on phones).
 * `onSubmit` gets the CheckoutData.
 */
export function StorefrontCheckout({
  variant = "one-page",
  lines,
  shippingRates,
  paymentOptions,
  countries,
  defaultValues,
  express,
  addressAutocomplete,
  applied = [],
  onApplyCode,
  onRemoveCode,
  taxRate,
  onSubmit,
  brand,
  footer,
  locale,
  currency,
  labels: custom,
  className,
}: MoneyFormat & {
  variant?: "one-page" | "multi-step"
  lines: StorefrontCartLine[]
  shippingRates: ShippingRate[]
  paymentOptions: CheckoutPaymentOption[]
  countries: { code: string; name: string }[]
  defaultValues?: Partial<CheckoutData>
  /** Express buttons (Apple Pay, PayPal …) above the form. */
  express?: React.ReactNode
  addressAutocomplete?: (props: AddressAutocompleteProps) => React.ReactNode
  applied?: AppliedCode[]
  onApplyCode?: (code: string) => Promise<ApplyCodeResult> | ApplyCodeResult
  onRemoveCode?: (code: string) => void
  taxRate?: number
  onSubmit: (data: CheckoutData) => void | Promise<void>
  /** The shop's name or logo above the form. */
  brand?: React.ReactNode
  /** Under the form, e.g. policy links. */
  footer?: React.ReactNode
  labels?: Partial<StorefrontCheckoutLabels>
  className?: string
}) {
  const labels = { ...STOREFRONT_CHECKOUT_LABELS, ...custom }
  const id = React.useId()
  const [data, setData] = React.useState<CheckoutData>(() => ({
    email: "",
    marketing: false,
    billingSameAsShipping: true,
    shippingRateId: shippingRates[0]?.id ?? "",
    paymentId: paymentOptions[0]?.id ?? "",
    saveInfo: false,
    ...defaultValues,
    shipping: {
      ...EMPTY_ADDRESS,
      country: countries[0]?.code ?? "",
      ...defaultValues?.shipping,
    },
  }))
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [step, setStep] = React.useState<Step>("information")
  const [busy, setBusy] = React.useState(false)
  const rate = shippingRates.find((r) => r.id === data.shippingRateId)
  const showShipping = variant === "one-page" || step !== "information"
  const totals = orderTotals({
    lines,
    applied,
    shipping: showShipping ? rate?.price : null,
    taxRate,
  })
  const money = (c: number) => formatMoney(c, { locale, currency })

  const setAddress = (
    key: "shipping" | "billing",
    patch: Partial<CheckoutAddress>
  ) =>
    setData((d) => ({
      ...d,
      [key]: {
        ...EMPTY_ADDRESS,
        country: countries[0]?.code ?? "",
        ...d[key],
        ...patch,
      },
    }))

  const validate = (scope: Step | "all") => {
    const next: Record<string, string> = {}
    if (scope === "information" || scope === "all") {
      if (!/^\S+@\S+\.\S+$/.test(data.email))
        next.email = data.email ? labels.invalidEmail : labels.required
      for (const k of [
        "firstName",
        "lastName",
        "address1",
        "postalCode",
        "city",
      ] as const)
        if (!data.shipping[k].trim()) next[`shipping.${k}`] = labels.required
    }
    if (
      (scope === "payment" || scope === "all") &&
      !data.billingSameAsShipping
    ) {
      for (const k of [
        "firstName",
        "lastName",
        "address1",
        "postalCode",
        "city",
      ] as const)
        if (!data.billing?.[k]?.trim()) next[`billing.${k}`] = labels.required
    }
    setErrors(next)
    if (Object.keys(next).length) {
      const first = Object.keys(next)[0]!
      document.getElementById(`${id}-${first.replace(".", "-")}`)?.focus()
      return false
    }
    return true
  }

  const submit = async () => {
    if (!validate("all")) return
    setBusy(true)
    await onSubmit(data)
    setBusy(false)
  }

  const err = (key: string) =>
    errors[key] && (
      <p
        id={`${id}-${key.replace(".", "-")}-error`}
        className="text-xs text-destructive"
      >
        {errors[key]}
      </p>
    )
  const inputClass =
    "h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive"
  const text = (
    key: string,
    label: string,
    value: string,
    onChange: (v: string) => void,
    extra: React.InputHTMLAttributes<HTMLInputElement> = {},
    className?: string
  ) => {
    const fid = `${id}-${key.replace(".", "-")}`
    return (
      <div className={cn("flex flex-col gap-1", className)}>
        <label htmlFor={fid} className="text-xs text-muted-foreground">
          {label}
        </label>
        <input
          id={fid}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!errors[key] || undefined}
          aria-describedby={errors[key] ? `${fid}-error` : undefined}
          className={inputClass}
          {...extra}
        />
        {err(key)}
      </div>
    )
  }

  const addressFields = (key: "shipping" | "billing") => {
    const a = data[key] ?? {
      ...EMPTY_ADDRESS,
      country: countries[0]?.code ?? "",
    }
    const set = (patch: Partial<CheckoutAddress>) => setAddress(key, patch)
    const auto = key === "shipping" ? "shipping" : "billing"
    const streetId = `${id}-${key}-address1`
    return (
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 flex flex-col gap-1">
          <label
            htmlFor={`${id}-${key}-country`}
            className="text-xs text-muted-foreground"
          >
            {labels.country}
          </label>
          <select
            id={`${id}-${key}-country`}
            value={a.country}
            autoComplete={`${auto} country`}
            onChange={(e) => set({ country: e.target.value })}
            className={inputClass}
          >
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        {text(
          `${key}.firstName`,
          labels.firstName,
          a.firstName,
          (v) => set({ firstName: v }),
          { autoComplete: `${auto} given-name` }
        )}
        {text(
          `${key}.lastName`,
          labels.lastName,
          a.lastName,
          (v) => set({ lastName: v }),
          { autoComplete: `${auto} family-name` }
        )}
        {text(
          `${key}.company`,
          labels.company,
          a.company ?? "",
          (v) => set({ company: v }),
          { autoComplete: `${auto} organization` },
          "col-span-2"
        )}
        {addressAutocomplete ? (
          <div className="col-span-2 flex flex-col gap-1">
            <label htmlFor={streetId} className="text-xs text-muted-foreground">
              {labels.address1}
            </label>
            {addressAutocomplete({
              id: streetId,
              value: a.address1,
              onValueChange: (v) => set({ address1: v }),
              onSelect: (patch) => set(patch),
              "aria-invalid": !!errors[`${key}.address1`],
              placeholder: labels.address1Placeholder,
            })}
            {err(`${key}.address1`)}
          </div>
        ) : (
          text(
            `${key}.address1`,
            labels.address1,
            a.address1,
            (v) => set({ address1: v }),
            {
              autoComplete: `${auto} address-line1`,
              placeholder: labels.address1Placeholder,
            },
            "col-span-2"
          )
        )}
        {text(
          `${key}.address2`,
          labels.address2,
          a.address2 ?? "",
          (v) => set({ address2: v }),
          { autoComplete: `${auto} address-line2` },
          "col-span-2"
        )}
        {text(
          `${key}.postalCode`,
          labels.postalCode,
          a.postalCode,
          (v) => set({ postalCode: v }),
          { autoComplete: `${auto} postal-code` },
          "max-sm:col-span-1"
        )}
        {text(`${key}.city`, labels.city, a.city, (v) => set({ city: v }), {
          autoComplete: `${auto} address-level2`,
        })}
        {key === "shipping" &&
          text(
            `${key}.phone`,
            labels.phone,
            a.phone ?? "",
            (v) => set({ phone: v }),
            { autoComplete: `${auto} tel`, type: "tel" },
            "col-span-2"
          )}
      </div>
    )
  }

  const section = (
    n: number,
    title: string,
    children: React.ReactNode,
    aside?: React.ReactNode
  ) => (
    <section aria-labelledby={`${id}-s${n}`} className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2
          id={`${id}-s${n}`}
          className="flex items-center gap-2 text-lg font-semibold"
        >
          {variant === "one-page" && (
            <span className="flex size-6 items-center justify-center rounded-full bg-foreground text-xs text-background">
              {n}
            </span>
          )}
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  )

  const contact = section(
    1,
    labels.contact,
    <div className="flex flex-col gap-2">
      {text(
        "email",
        labels.email,
        data.email,
        (v) => setData((d) => ({ ...d, email: v })),
        { type: "email", autoComplete: "email", inputMode: "email" }
      )}
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={data.marketing}
          onCheckedChange={(v) => setData((d) => ({ ...d, marketing: !!v }))}
        />
        {labels.marketing}
      </label>
    </div>
  )
  const delivery = section(
    2,
    labels.delivery,
    <div className="flex flex-col gap-3">
      {addressFields("shipping")}
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={data.saveInfo}
          onCheckedChange={(v) => setData((d) => ({ ...d, saveInfo: !!v }))}
        />
        {labels.saveInfo}
      </label>
    </div>
  )
  const method = section(
    variant === "one-page" ? 3 : 1,
    labels.shippingMethod,
    <div
      role="radiogroup"
      aria-label={labels.shippingMethod}
      className="divide-y overflow-hidden rounded-xl border"
    >
      {shippingRates.map((r) => (
        <label
          key={r.id}
          className={cn(
            "flex cursor-pointer items-center gap-3 p-3 text-sm has-checked:bg-primary/5",
            "has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
          )}
        >
          <input
            type="radio"
            name={`${id}-rate`}
            checked={data.shippingRateId === r.id}
            onChange={() => setData((d) => ({ ...d, shippingRateId: r.id }))}
            className="size-4 accent-primary"
          />
          <span className="flex flex-1 flex-col">
            <span className="font-medium">{r.label}</span>
            {(r.eta || r.description) && (
              <span className="text-xs text-muted-foreground">
                {[r.eta, r.description].filter(Boolean).join(" · ")}
              </span>
            )}
          </span>
          <span className="font-medium tabular-nums">
            {r.price === 0 ? labels.free : money(r.price)}
          </span>
        </label>
      ))}
    </div>
  )
  const payment = section(
    variant === "one-page" ? 4 : 1,
    labels.payment,
    <div className="flex flex-col gap-4">
      <p className="-mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
        <LockIcon aria-hidden className="size-3.5" />
        {labels.paymentNote}
      </p>
      <div
        role="radiogroup"
        aria-label={labels.payment}
        className="divide-y overflow-hidden rounded-xl border"
      >
        {paymentOptions.map((p) => {
          const on = data.paymentId === p.id
          return (
            <div key={p.id} className={cn(on && "bg-primary/5")}>
              <label className="flex cursor-pointer items-center gap-3 p-3 text-sm has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50">
                <input
                  type="radio"
                  name={`${id}-pay`}
                  checked={on}
                  onChange={() => setData((d) => ({ ...d, paymentId: p.id }))}
                  className="size-4 accent-primary"
                />
                <span className="flex flex-1 flex-col">
                  <span className="font-medium">{p.label}</span>
                  {p.description && (
                    <span className="text-xs text-muted-foreground">
                      {p.description}
                    </span>
                  )}
                </span>
                {p.icon}
              </label>
              {on && p.content && (
                <div className="border-t bg-muted/30 p-3">{p.content}</div>
              )}
            </div>
          )
        })}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={data.billingSameAsShipping}
          onCheckedChange={(v) =>
            setData((d) => ({ ...d, billingSameAsShipping: !!v }))
          }
        />
        {labels.billingSame}
      </label>
      {!data.billingSameAsShipping && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">{labels.billingAddress}</h3>
          {addressFields("billing")}
        </div>
      )}
    </div>
  )
  const payButton = (
    <Button
      size="lg"
      className="h-12 w-full text-base"
      disabled={busy}
      onClick={() => void submit()}
    >
      <LockIcon />
      {busy
        ? labels.paying
        : labels.pay.replace("{total}", money(totals.total))}
    </Button>
  )
  const expressBlock = express && (
    <div className="flex flex-col gap-3">
      <p className="text-center text-sm text-muted-foreground">
        {labels.express}
      </p>
      {express}
      <div className="flex items-center gap-3 text-xs text-muted-foreground uppercase">
        <span className="h-px flex-1 bg-border" />
        {labels.orPayBelow}
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  )

  const steps: { id: Step; label: string }[] = [
    { id: "information", label: labels.stepInformation },
    { id: "shipping", label: labels.stepShipping },
    { id: "payment", label: labels.stepPayment },
  ]
  const stepIndex = steps.findIndex((s) => s.id === step)
  const a = data.shipping
  const review = (
    <dl className="divide-y rounded-xl border text-sm">
      {[
        {
          label: labels.reviewContact,
          value: data.email,
          to: "information" as Step,
        },
        {
          label: labels.reviewShipTo,
          value: [
            a.address1,
            a.address2,
            `${a.postalCode} ${a.city}`,
            countries.find((c) => c.code === a.country)?.name,
          ]
            .filter(Boolean)
            .join(", "),
          to: "information" as Step,
        },
        ...(step === "payment" && rate
          ? [
              {
                label: labels.reviewMethod,
                value: `${rate.label} · ${rate.price === 0 ? labels.free : money(rate.price)}`,
                to: "shipping" as Step,
              },
            ]
          : []),
      ].map((r) => (
        <div key={r.label} className="flex items-start gap-3 p-3">
          <dt className="w-20 shrink-0 text-muted-foreground">{r.label}</dt>
          <dd className="min-w-0 flex-1 break-words">{r.value}</dd>
          <Button
            variant="link"
            size="sm"
            className="h-auto px-0"
            onClick={() => setStep(r.to)}
          >
            {labels.change}
          </Button>
        </div>
      ))}
    </dl>
  )

  const form =
    variant === "one-page" ? (
      <div className="flex flex-col gap-8">
        {expressBlock}
        {contact}
        {delivery}
        {method}
        {payment}
        {payButton}
      </div>
    ) : (
      <div className="flex flex-col gap-6">
        <nav aria-label={labels.steps}>
          <ol className="flex flex-wrap items-center gap-1 text-sm">
            {steps.map((s, i) => (
              <li key={s.id} className="flex items-center gap-1">
                {i > 0 && (
                  <span aria-hidden className="text-muted-foreground">
                    ›
                  </span>
                )}
                {i < stepIndex ? (
                  <button
                    type="button"
                    className="text-primary hover:underline"
                    onClick={() => setStep(s.id)}
                  >
                    {s.label}
                  </button>
                ) : (
                  <span
                    aria-current={i === stepIndex ? "step" : undefined}
                    className={
                      i === stepIndex ? "font-medium" : "text-muted-foreground"
                    }
                  >
                    {s.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        {step === "information" && (
          <>
            {expressBlock}
            {contact}
            {delivery}
          </>
        )}
        {step !== "information" && review}
        {step === "shipping" && method}
        {step === "payment" && payment}
        <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          {stepIndex > 0 ? (
            <Button
              variant="ghost"
              onClick={() => setStep(steps[stepIndex - 1]!.id)}
            >
              ‹ {labels.back}
            </Button>
          ) : (
            <span />
          )}
          {step === "payment" ? (
            <div className="sm:w-64">{payButton}</div>
          ) : (
            <Button
              size="lg"
              className="h-11"
              onClick={() => {
                if (step === "information" && validate("information"))
                  setStep("shipping")
                else if (step === "shipping") setStep("payment")
              }}
            >
              {step === "information"
                ? labels.continueToShipping
                : labels.continueToPayment}
            </Button>
          )}
        </div>
      </div>
    )

  return (
    <div
      data-slot="storefront-checkout"
      data-variant={variant}
      className={cn(
        "grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)]",
        className
      )}
    >
      <div className="flex flex-col gap-6 py-6 lg:order-1 lg:border-r lg:pr-10">
        {brand && <div className="text-xl font-semibold">{brand}</div>}
        <OrderSummary
          lines={lines}
          applied={applied}
          onApplyCode={onApplyCode}
          onRemoveCode={onRemoveCode}
          shipping={showShipping ? rate?.price : null}
          taxRate={taxRate}
          locale={locale}
          currency={currency}
          labels={labels}
          className="rounded-xl bg-muted/40 px-4 lg:hidden"
        />
        {form}
        {footer && (
          <div className="border-t pt-4 text-xs text-muted-foreground">
            {footer}
          </div>
        )}
      </div>
      <aside className="hidden bg-muted/40 py-6 lg:order-2 lg:block lg:pl-10">
        <div className="sticky top-6">
          <OrderSummary
            lines={lines}
            applied={applied}
            onApplyCode={onApplyCode}
            onRemoveCode={onRemoveCode}
            shipping={showShipping ? rate?.price : null}
            taxRate={taxRate}
            collapsible={false}
            locale={locale}
            currency={currency}
            labels={labels}
          />
          <p className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground">
            <CheckIcon aria-hidden className="size-3.5 text-success" />
            {labels.secure}
          </p>
        </div>
      </aside>
    </div>
  )
}
