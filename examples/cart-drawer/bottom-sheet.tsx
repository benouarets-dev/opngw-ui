"use client"

import * as React from "react"

import { CartDrawer } from "@/components/opngw/cart-drawer"
import { Button } from "@/components/ui/button"
import { useDemoCart } from "@/examples/storefront"

/** The drawer as a bottom sheet (phones), in euros with discount rows; empty it to see the empty state. */
export default function BottomSheetCart() {
  const cart = useDemoCart()
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open cart ({cart.count})
      </Button>
      <CartDrawer
        side="bottom"
        open={open}
        onOpenChange={setOpen}
        lines={cart.lines}
        onQuantityChange={cart.setQuantity}
        onRemove={cart.remove}
        onCheckout={() => setOpen(false)}
        rows={[{ label: "Discount (WELCOME10)", value: "−14,00 €" }]}
        locale="de-DE"
        currency="EUR"
        labels={{
          title: "Warenkorb",
          checkout: "Zur Kasse",
          subtotal: "Zwischensumme",
        }}
      />
    </>
  )
}
