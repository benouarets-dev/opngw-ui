"use client"

import { ProductForm } from "@/components/opngw/product-form"
import { done, products } from "@/examples/use-cases"

/** Editing a product: the fields and the current image are filled in. */
export default function ProductFormEdit() {
  const p = products[0]
  return (
    <ProductForm
      save={done}
      className="w-full"
      values={{
        id: p.id,
        name: p.name,
        description: p.description,
        price: "18.00",
        stock: 24,
        imageUrl: p.imageUrl,
      }}
    />
  )
}
