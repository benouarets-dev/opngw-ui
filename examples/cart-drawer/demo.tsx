"use client"

import * as React from "react"

import { CartButton, CartDrawer } from "@/components/opngw/cart-drawer"
import { ProductCarousel } from "@/components/opngw/product-carousel"
import {
  CURRENCY,
  LOCALE,
  STORE_PRODUCTS,
  useDemoCart,
} from "@/examples/storefront"

/** The bag button opens the drawer: free-shipping progress, steppers, an upsell row and an order note. */
export default function CartDrawerDemo() {
  const cart = useDemoCart()
  const [open, setOpen] = React.useState(false)
  const [note, setNote] = React.useState("")
  return (
    <>
      <CartButton count={cart.count} onClick={() => setOpen(true)} />
      <CartDrawer
        open={open}
        onOpenChange={setOpen}
        lines={cart.lines}
        onQuantityChange={cart.setQuantity}
        onRemove={cart.remove}
        onCheckout={() => setOpen(false)}
        freeShippingThreshold={15000}
        note={note}
        onNoteChange={setNote}
        upsell={
          <ProductCarousel
            variant="compact"
            products={STORE_PRODUCTS.filter(
              (p) => !cart.lines.some((l) => l.productId === p.id)
            ).slice(0, 5)}
            onAddToCart={(id) => cart.add(id)}
            locale={LOCALE}
            currency={CURRENCY}
          />
        }
        locale={LOCALE}
        currency={CURRENCY}
      />
    </>
  )
}
