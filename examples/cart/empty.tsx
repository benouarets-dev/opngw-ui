"use client"

import { CartLines } from "@/components/opngw/cart"
import { done } from "@/examples/use-cases"

/** An empty cart. */
export default function CartEmpty() {
  return <CartLines lines={[]} setQuantity={done} />
}
