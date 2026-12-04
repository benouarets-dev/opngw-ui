"use client"

import { CartLines, CartSummary } from "@/components/opngw/cart"
import { Button } from "@/components/ui/button"
import { cartLines, done } from "@/examples/use-cases"

export default function CartDemo() {
  return (
    <div className="grid w-full gap-6 md:grid-cols-[1fr_18rem]">
      <CartLines lines={cartLines} setQuantity={done} />
      <CartSummary
        subtotal="€48.00"
        shipping="€4.90"
        total="€52.90"
        action={<Button size="lg">Check out</Button>}
      />
    </div>
  )
}
