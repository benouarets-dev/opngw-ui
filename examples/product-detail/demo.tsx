"use client"

import { ProductDetail } from "@/components/opngw/product-detail"
import { done, products } from "@/examples/use-cases"

export default function ProductDetailDemo() {
  return <ProductDetail product={products[1]} stock={4} addToCart={done} />
}
