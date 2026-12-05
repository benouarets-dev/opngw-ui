"use client"

import * as React from "react"
import {
  CheckCircle2Icon,
  MailIcon,
  PackageIcon,
  UserPlusIcon,
} from "lucide-react"

import type { StorefrontCartLine } from "@/components/opngw/cart-drawer"
import {
  formatDate,
  formatMoney,
  type MoneyFormat,
} from "@/components/opngw/commerce-format"
import type { CheckoutAddress } from "@/components/opngw/storefront-checkout"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** A placed order as the thank-you page shows it; money in cents. */
export interface ConfirmedOrder {
  number: string
  email: string
  /** ISO date-time. */
  placedAt: string
  firstName: string
  lines: StorefrontCartLine[]
  subtotal: number
  discount?: number
  shipping: number
  tax?: number
  total: number
  shippingAddress: CheckoutAddress
  billingAddress?: CheckoutAddress
  shippingMethod: string
  /** ISO date range of the expected delivery. */
  deliveryEstimate?: [string, string]
  /** e.g. "Visa •••• 4242". */
  paymentMethod: string
}

/** The texts of the confirmation; `{name}`, `{number}`, `{email}`, `{from}`, `{to}`. */
export interface OrderConfirmationLabels {
  thanks: string
  confirmed: string
  orderNumber: string
  emailSent: string
  estimate: string
  items: string
  quantity: string
  subtotal: string
  discount: string
  shipping: string
  free: string
  taxes: string
  total: string
  shippingAddress: string
  billingAddress: string
  sameAsShipping: string
  shippingMethod: string
  payment: string
  createAccount: string
  createAccountDescription: string
  createAccountAction: string
  continueShopping: string
  trackOrder: string
  print: string
}

export const ORDER_CONFIRMATION_LABELS: OrderConfirmationLabels = {
  thanks: "Thank you, {name}!",
  confirmed: "Your order is confirmed",
  orderNumber: "Order {number}",
  emailSent:
    "We've sent a confirmation to {email}. You'll get another email when it ships.",
  estimate: "Estimated delivery: {from} – {to}",
  items: "Items",
  quantity: "Qty {count}",
  subtotal: "Subtotal",
  discount: "Discount",
  shipping: "Shipping",
  free: "Free",
  taxes: "Taxes",
  total: "Total",
  shippingAddress: "Shipping address",
  billingAddress: "Billing address",
  sameAsShipping: "Same as shipping address",
  shippingMethod: "Shipping method",
  payment: "Payment",
  createAccount: "Save your information for next time",
  createAccountDescription:
    "Create an account to track orders and check out faster.",
  createAccountAction: "Create account",
  continueShopping: "Continue shopping",
  trackOrder: "Track order",
  print: "Print",
}

/** An address as lines. */
export function AddressBlock({
  address,
  countryName,
}: {
  address: CheckoutAddress
  countryName?: string
}) {
  return (
    <address className="text-sm leading-relaxed not-italic">
      {address.firstName} {address.lastName}
      <br />
      {address.company && (
        <>
          {address.company}
          <br />
        </>
      )}
      {address.address1}
      {address.address2 && `, ${address.address2}`}
      <br />
      {address.postalCode} {address.city}
      {address.region && `, ${address.region}`}
      <br />
      {countryName ?? address.country}
    </address>
  )
}

/**
 * The thank-you page after checkout: a confirmation hero with the order number and the email
 * note, the estimated delivery, the items and totals, the addresses, shipping and payment
 * method, an optional "Create account" prompt (`onCreateAccount`), and Continue shopping, Track
 * order and Print actions. `variant="split"` puts the details beside the items, `stacked` below
 * them.
 */
export function OrderConfirmation({
  order,
  variant = "split",
  onContinue,
  onTrack,
  onCreateAccount,
  countryName,
  locale,
  currency,
  labels: custom,
  className,
}: MoneyFormat & {
  order: ConfirmedOrder
  variant?: "split" | "stacked"
  onContinue?: () => void
  onTrack?: () => void
  /** Shows the create-account prompt for guest orders. */
  onCreateAccount?: () => void
  /** Country code → name. */
  countryName?: (code: string) => string
  labels?: Partial<OrderConfirmationLabels>
  className?: string
}) {
  const labels = { ...ORDER_CONFIRMATION_LABELS, ...custom }
  const money = (c: number) => formatMoney(c, { locale, currency })
  const row = (label: string, value: React.ReactNode, strong = false) => (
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
  const details = (
    <div className="grid grid-cols-1 gap-6 rounded-xl border p-5 @lg:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <h3 className="text-sm font-medium">{labels.shippingAddress}</h3>
        <AddressBlock
          address={order.shippingAddress}
          countryName={countryName?.(order.shippingAddress.country)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="text-sm font-medium">{labels.billingAddress}</h3>
        {order.billingAddress ? (
          <AddressBlock
            address={order.billingAddress}
            countryName={countryName?.(order.billingAddress.country)}
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            {labels.sameAsShipping}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="text-sm font-medium">{labels.shippingMethod}</h3>
        <p className="text-sm">{order.shippingMethod}</p>
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="text-sm font-medium">{labels.payment}</h3>
        <p className="text-sm">{order.paymentMethod}</p>
      </div>
    </div>
  )
  return (
    <div
      data-slot="order-confirmation"
      className={cn("@container flex flex-col gap-8", className)}
    >
      <header className="flex flex-col items-start gap-3 @lg:flex-row @lg:items-center">
        <CheckCircle2Icon
          aria-hidden
          className="size-12 shrink-0 text-success"
        />
        <div className="flex flex-col gap-0.5">
          <p className="text-sm text-muted-foreground">
            {labels.orderNumber.replace("{number}", order.number)}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            {labels.thanks.replace("{name}", order.firstName)}
          </h1>
        </div>
        <div className="flex gap-2 @lg:ml-auto print:hidden">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            {labels.print}
          </Button>
        </div>
      </header>
      <div
        role="status"
        className="flex flex-col gap-2 rounded-xl border bg-success/5 p-5"
      >
        <p className="font-medium">{labels.confirmed}</p>
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <MailIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          {labels.emailSent.replace("{email}", order.email)}
        </p>
        {order.deliveryEstimate && (
          <p className="flex items-center gap-2 text-sm">
            <PackageIcon
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground"
            />
            {labels.estimate
              .replace(
                "{from}",
                formatDate(order.deliveryEstimate[0], locale, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })
              )
              .replace(
                "{to}",
                formatDate(order.deliveryEstimate[1], locale, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })
              )}
          </p>
        )}
      </div>
      <div
        className={cn(
          "grid grid-cols-[minmax(0,1fr)] gap-8",
          variant === "split" && "@3xl:grid-cols-[minmax(0,1fr)_22rem]"
        )}
      >
        <div className="flex flex-col gap-6">
          {details}
          {onCreateAccount && (
            <div className="flex flex-col gap-3 rounded-xl border border-dashed p-5 @lg:flex-row @lg:items-center">
              <UserPlusIcon
                aria-hidden
                className="size-6 shrink-0 text-primary"
              />
              <div className="flex-1">
                <p className="font-medium">{labels.createAccount}</p>
                <p className="text-sm text-muted-foreground">
                  {labels.createAccountDescription}
                </p>
              </div>
              <Button variant="outline" onClick={onCreateAccount}>
                {labels.createAccountAction}
              </Button>
            </div>
          )}
        </div>
        <section
          aria-label={labels.items}
          className={cn(
            "flex flex-col gap-4 rounded-xl bg-muted/40 p-5",
            variant === "stacked" && "order-first"
          )}
        >
          <ul className="flex flex-col gap-3">
            {order.lines.map((l) => (
              <li key={l.id} className="flex items-center gap-3">
                <div className="size-14 shrink-0 overflow-hidden rounded-lg border bg-muted">
                  {l.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={l.image}
                      alt=""
                      className="size-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="truncate font-medium">{l.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {[
                      l.variant,
                      labels.quantity.replace("{count}", String(l.quantity)),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <span className="text-sm tabular-nums">
                  {money(l.price * l.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="flex flex-col gap-2 border-t pt-4">
            {row(labels.subtotal, money(order.subtotal))}
            {order.discount
              ? row(
                  labels.discount,
                  <span className="text-success">−{money(order.discount)}</span>
                )
              : null}
            {row(
              labels.shipping,
              order.shipping === 0 ? labels.free : money(order.shipping)
            )}
            {order.tax ? row(labels.taxes, money(order.tax)) : null}
            <div className="border-t" />
            {row(labels.total, money(order.total), true)}
          </dl>
          <p className="text-xs text-muted-foreground">
            {formatDate(order.placedAt, locale, {
              dateStyle: "long",
              timeStyle: "short",
            })}
          </p>
        </section>
      </div>
      <div className="flex flex-col-reverse gap-2 @lg:flex-row @lg:justify-end print:hidden">
        {onTrack && (
          <Button variant="outline" size="lg" onClick={onTrack}>
            {labels.trackOrder}
          </Button>
        )}
        {onContinue && (
          <Button size="lg" onClick={onContinue}>
            {labels.continueShopping}
          </Button>
        )}
      </div>
    </div>
  )
}
