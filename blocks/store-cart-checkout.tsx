"use client"

import * as React from "react"

import {
  cartSubtotal,
  FreeShippingProgress,
  StorefrontCartLines,
} from "@/components/opngw/cart-drawer"
import {
  GiftCardInput,
  type AppliedCode,
} from "@/components/opngw/gift-card-input"
import { OrderConfirmation } from "@/components/opngw/order-confirmation"
import { OrderTracking } from "@/components/opngw/order-tracking"
import { ProductCarousel } from "@/components/opngw/product-carousel"
import { SegmentedControl } from "@/components/opngw/segmented-control"
import {
  orderTotals,
  StorefrontCheckout,
  type CheckoutData,
} from "@/components/opngw/storefront-checkout"
import { Button } from "@/components/ui/button"
import { formatMoney } from "@/components/opngw/commerce-format"
import {
  AddressAutocompleteDemo,
  applyDemoCode,
  CONFIRMED_ORDER,
  COUNTRIES,
  CURRENCY,
  ExpressButtons,
  LOCALE,
  PAYMENT_OPTIONS,
  SHIPMENT,
  SHIPPING_RATES,
  STORE_PRODUCTS,
  StoreShell,
  useDemoCart,
} from "@/examples/storefront"

type Stage = "cart" | "checkout" | "done" | "tracking"

/**
 * Cart page → checkout → thank-you → tracking: the cart with steppers, free-shipping progress,
 * codes and cross-sells; the checkout as one page or in steps (switch above it) with express
 * buttons and address autocomplete; the confirmation built from the submitted data; and the
 * shipment tracking.
 */
export default function StoreCartCheckoutBlock() {
  const cart = useDemoCart()
  const [open, setOpen] = React.useState(false)
  const [stage, setStage] = React.useState<Stage>("cart")
  const [variant, setVariant] = React.useState<"one-page" | "multi-step">(
    "one-page"
  )
  const [applied, setApplied] = React.useState<AppliedCode[]>([])
  const [order, setOrder] = React.useState(CONFIRMED_ORDER)
  const money = (c: number) =>
    formatMoney(c, { locale: LOCALE, currency: CURRENCY })
  const subtotal = cartSubtotal(cart.lines)
  const applyCode = (code: string) => {
    const r = applyDemoCode(code, subtotal)
    if (r.ok) setApplied((a) => [...a, r.applied])
    return r
  }
  const removeCode = (code: string) =>
    setApplied((a) => a.filter((x) => x.code !== code))
  const place = async (data: CheckoutData) => {
    await new Promise((r) => setTimeout(r, 600))
    const rate = SHIPPING_RATES.find((r) => r.id === data.shippingRateId)!
    const t = orderTotals({
      lines: cart.lines,
      applied,
      shipping: rate.price,
      taxRate: 0.08,
    })
    setOrder({
      ...CONFIRMED_ORDER,
      email: data.email,
      firstName: data.shipping.firstName,
      lines: cart.lines,
      subtotal: t.subtotal,
      discount: t.discount + t.gift,
      shipping: t.shipping ?? 0,
      tax: t.tax,
      total: t.total,
      shippingAddress: data.shipping,
      billingAddress: data.billingSameAsShipping ? undefined : data.billing,
      shippingMethod: `${rate.label} · ${rate.eta ?? ""}`,
      paymentMethod:
        PAYMENT_OPTIONS.find((p) => p.id === data.paymentId)?.label ?? "",
    })
    setStage("done")
    cart.clear()
    setApplied([])
  }
  return (
    <StoreShell
      current="shop"
      cart={cart}
      cartOpen={open}
      onCartOpenChange={setOpen}
      onCheckout={() => setStage("checkout")}
    >
      {stage === "cart" && (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section className="flex flex-col gap-6">
            <h1 className="text-3xl font-semibold tracking-tight">Your cart</h1>
            <FreeShippingProgress
              subtotal={subtotal}
              threshold={15000}
              locale={LOCALE}
              currency={CURRENCY}
            />
            <StorefrontCartLines
              lines={cart.lines}
              onQuantityChange={cart.setQuantity}
              onRemove={cart.remove}
              locale={LOCALE}
              currency={CURRENCY}
            />
            {cart.lines.length === 0 && (
              <p className="text-muted-foreground">Your cart is empty.</p>
            )}
            <ProductCarousel
              title="Pairs well with"
              variant="compact"
              products={STORE_PRODUCTS.filter(
                (p) =>
                  !p.soldOut && !cart.lines.some((l) => l.productId === p.id)
              ).slice(0, 6)}
              onAddToCart={(id) => cart.add(id)}
              locale={LOCALE}
              currency={CURRENCY}
            />
          </section>
          <aside className="flex h-fit flex-col gap-4 rounded-xl border p-5 lg:sticky lg:top-20">
            <h2 className="font-semibold">Summary</h2>
            <GiftCardInput
              applied={applied}
              onApply={applyCode}
              onRemove={removeCode}
              locale={LOCALE}
              currency={CURRENCY}
            />
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{money(subtotal)}</dd>
              </div>
              {applied.map((a) => (
                <div key={a.code} className="flex justify-between">
                  <dt className="text-muted-foreground">
                    {a.kind === "gift-card" ? "Gift card" : a.code}
                  </dt>
                  <dd className="text-success tabular-nums">
                    −{money(a.amount)}
                  </dd>
                </div>
              ))}
              <div className="flex justify-between border-t pt-2 text-base font-semibold">
                <dt>Estimated total</dt>
                <dd className="tabular-nums">
                  {money(
                    Math.max(
                      0,
                      subtotal - applied.reduce((s, a) => s + a.amount, 0)
                    )
                  )}
                </dd>
              </div>
            </dl>
            <Button
              size="lg"
              disabled={cart.lines.length === 0}
              onClick={() => setStage("checkout")}
            >
              Check out
            </Button>
            <ExpressButtons />
          </aside>
        </div>
      )}
      {stage === "checkout" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button variant="ghost" size="sm" onClick={() => setStage("cart")}>
              ‹ Back to cart
            </Button>
            <SegmentedControl
              aria-label="Checkout layout"
              size="sm"
              segments={[
                { value: "one-page", label: "One page" },
                { value: "multi-step", label: "Steps" },
              ]}
              value={[variant]}
              onValueChange={(v) => v[0] && setVariant(v[0] as typeof variant)}
            />
          </div>
          <StorefrontCheckout
            key={variant}
            variant={variant}
            lines={cart.lines}
            shippingRates={SHIPPING_RATES}
            paymentOptions={PAYMENT_OPTIONS}
            countries={COUNTRIES}
            express={<ExpressButtons />}
            addressAutocomplete={(p) => <AddressAutocompleteDemo {...p} />}
            applied={applied}
            onApplyCode={applyCode}
            onRemoveCode={removeCode}
            taxRate={0.08}
            onSubmit={place}
            footer="Refund policy · Shipping · Privacy policy · Terms of service"
            locale={LOCALE}
            currency={CURRENCY}
          />
        </div>
      )}
      {stage === "done" && (
        <OrderConfirmation
          order={order}
          onContinue={() => setStage("cart")}
          onTrack={() => setStage("tracking")}
          onCreateAccount={() => undefined}
          countryName={(c) => COUNTRIES.find((x) => x.code === c)?.name ?? c}
          locale={LOCALE}
          currency={CURRENCY}
        />
      )}
      {stage === "tracking" && (
        <div className="flex flex-col gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={() => setStage("done")}
          >
            ‹ Back to order
          </Button>
          <OrderTracking
            className="max-w-3xl"
            shipment={{
              ...SHIPMENT,
              orderNumber: order.number,
              status: "packed",
              eta: "2026-11-24",
              stageTimes: {
                ordered: SHIPMENT.stageTimes!.ordered,
                packed: SHIPMENT.stageTimes!.packed,
              },
              events: SHIPMENT.events.slice(0, 2),
            }}
            locale={LOCALE}
          />
        </div>
      )}
    </StoreShell>
  )
}
