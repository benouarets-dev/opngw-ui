"use client"

import { ProductGrid } from "@/components/opngw/product-grid"
import { done, products } from "@/examples/use-cases"

/** Four products with a sale price, a "New" badge and a sold-out item; each card posts to `addToCart`. */
export default function ProductGridDemo() {
  return (
    <ProductGrid
      products={products.slice(0, 4)}
      addToCart={done}
      className="w-full"
    />
  )
}
