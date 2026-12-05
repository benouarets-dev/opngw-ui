"use client"

import { ProductForm } from "@/components/opngw/product-form"
import { done } from "@/examples/use-cases"

/** Creating a product: every field empty, the stock at 0. */
export default function ProductFormDemo() {
  return <ProductForm save={done} className="w-full" />
}
