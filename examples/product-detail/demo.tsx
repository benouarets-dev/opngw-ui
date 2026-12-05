"use client"

import { ProductDetail } from "@/components/opngw/product-detail"
import { done, products } from "@/examples/use-cases"

/** A product on sale with few items left, the tax note and a quantity capped by the stock. */
export default function ProductDetailDemo() {
  return (
    <ProductDetail
      product={products[1]}
      stock={4}
      addToCart={done}
      taxNote="Incl. 19% VAT, plus shipping"
    />
  )
}
