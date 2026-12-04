"use client"

import { StoreIcon } from "lucide-react"
import * as React from "react"

import type { FormState } from "@/components/opngw/action-form"
import { CartLines, type CartLine, CartSummary } from "@/components/opngw/cart"
import { CheckoutForm } from "@/components/opngw/checkout-form"
import { CartButton } from "@/components/opngw/product-grid"
import { SiteHeader } from "@/components/opngw/site-header"
import { cartLines } from "@/examples/use-cases"

import { MockLink } from "./mock"

const euro = (cents: number) => `€${(cents / 100).toFixed(2)}`
const cents = (price: string) => Math.round(Number(price.slice(1)) * 100)

/**
 * Cart and checkout on one page: the lines with their quantity steppers, the totals, and the
 * form that places the order. Quantities change the totals as they would after the Server Action.
 */
export default function ShopCheckoutBlock() {
  const [lines, setLines] = React.useState<CartLine[]>(cartLines)
  const [placed, setPlaced] = React.useState(false)
  const setQuantity = async (
    _: FormState,
    data: FormData
  ): Promise<FormState> => {
    const id = String(data.get("productId"))
    const quantity = Number(data.get("quantity"))
    setLines((all) =>
      all
        .map((l) =>
          l.productId === id
            ? { ...l, quantity, total: euro(cents(l.unitPrice) * quantity) }
            : l
        )
        .filter((l) => l.quantity > 0)
    )
    return { ok: true }
  }
  const placeOrder = async (): Promise<FormState> => {
    await new Promise((r) => setTimeout(r, 600))
    setPlaced(true)
    return { ok: true }
  }
  const subtotal = lines.reduce(
    (sum, l) => sum + cents(l.unitPrice) * l.quantity,
    0
  )
  const shipping = lines.length ? 490 : 0
  return (
    <div className="min-h-svh bg-background">
      <SiteHeader
        brand={
          <>
            <StoreIcon className="size-5" /> Northwind Goods
          </>
        }
        nav={[
          { href: "/", label: "Shop" },
          { href: "/orders", label: "Orders" },
        ]}
        actions={
          <CartButton
            href="/cart"
            count={lines.reduce((n, l) => n + l.quantity, 0)}
            linkAs={MockLink}
          />
        }
        linkAs={MockLink}
      />
      <main className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-8 lg:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-8">
          <section className="flex flex-col gap-4">
            <h1 className="text-2xl font-semibold tracking-tight">Your cart</h1>
            <CartLines
              lines={lines}
              setQuantity={setQuantity}
              linkAs={MockLink}
            />
          </section>
          {lines.length > 0 && (
            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold">Checkout</h2>
              {placed ? (
                <p className="rounded-lg border bg-muted/40 p-4 text-sm">
                  Order #1043 placed. The fulfilment workflow has started.
                </p>
              ) : (
                <CheckoutForm
                  placeOrder={placeOrder}
                  defaults={{ country: "Germany" }}
                />
              )}
            </section>
          )}
        </div>
        <CartSummary
          className="self-start lg:sticky lg:top-20"
          subtotal={euro(subtotal)}
          shipping={euro(shipping)}
          total={euro(subtotal + shipping)}
          labels={{ title: "Summary" }}
        />
      </main>
    </div>
  )
}
