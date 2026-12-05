"use client"

import { ProductCarousel } from "@/components/opngw/product-carousel"
import { CURRENCY, LOCALE, STORE_PRODUCTS } from "@/examples/storefront"

/** Compact tiles with one-tap Add, for cross-sells in a cart or at checkout. */
export default function CompactCarousel() {
  return (
    <ProductCarousel
      className="w-full max-w-md"
      title="Complete the look"
      variant="compact"
      products={STORE_PRODUCTS.slice(1, 7)}
      onAddToCart={() => undefined}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
