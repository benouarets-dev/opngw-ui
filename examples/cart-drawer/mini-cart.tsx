"use client"

import { MiniCart } from "@/components/opngw/cart-drawer"
import { CURRENCY, LOCALE, useDemoCart } from "@/examples/storefront"

/** A mini cart in a popover under the header's bag button, with View cart and Check out. */
export default function MiniCartExample() {
  const cart = useDemoCart()
  return (
    <div className="flex w-full justify-end">
      <MiniCart
        lines={cart.lines}
        onQuantityChange={cart.setQuantity}
        onRemove={cart.remove}
        onCheckout={() => undefined}
        onViewCart={() => undefined}
        freeShippingThreshold={10000}
        locale={LOCALE}
        currency={CURRENCY}
      />
    </div>
  )
}
