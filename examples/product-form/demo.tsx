"use client"

import { ProductForm } from "@/components/opngw/product-form"
import { done } from "@/examples/use-cases"

export default function ProductFormDemo() {
  return <ProductForm save={done} className="w-full" />
}
