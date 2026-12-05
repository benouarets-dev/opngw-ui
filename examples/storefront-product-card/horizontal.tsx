"use client"

import { StorefrontProductCard } from "@/components/opngw/storefront-product-card"
import { STORE_PRODUCTS } from "@/examples/storefront"

/** Horizontal cards for lists and search results, here in euros with a German locale. */
export default function HorizontalCards() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-1">
      {STORE_PRODUCTS.slice(4, 7).map((p) => (
        <StorefrontProductCard
          key={p.id}
          product={p}
          variant="horizontal"
          onAddToCart={() => undefined}
          locale="de-DE"
          currency="EUR"
        />
      ))}
    </div>
  )
}
