"use client"

import { CartLines, CartSummary } from "@/components/opngw/cart"
import { Button } from "@/components/ui/button"
import { cartLines, done } from "@/examples/use-cases"

/** A cart beside its summary; the second line is at its stock limit. */
export default function CartDemo() {
  return (
    <div className="grid w-full gap-6 md:grid-cols-[minmax(0,1fr)_18rem]">
      <CartLines lines={cartLines} setQuantity={done} />
      <CartSummary
        subtotal="€48.00"
        shipping="€4.90"
        total="€52.90"
        itemCount={3}
        taxNote="Incl. €8.45 VAT"
        action={<Button size="lg">Check out</Button>}
      />
    </div>
  )
}
