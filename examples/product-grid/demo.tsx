"use client"

import { ProductGrid } from "@/components/opngw/product-grid"
import { done, products } from "@/examples/use-cases"

export default function ProductGridDemo() {
  return (
    <ProductGrid
      products={products.slice(0, 4)}
      addToCart={done}
      className="w-full"
    />
  )
}
