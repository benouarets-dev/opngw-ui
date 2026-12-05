"use client"

import * as React from "react"

import {
  StorefrontProductCard,
  StorefrontProductGrid,
} from "@/components/opngw/storefront-product-card"
import { CURRENCY, LOCALE, STORE_PRODUCTS } from "@/examples/storefront"

/** Detailed cards: vendor, rating, colour swatches, a teaser and Add to cart; a sold-out one. */
export default function DetailedCards() {
  const [added, setAdded] = React.useState<string | null>(null)
  return (
    <div className="flex w-full flex-col gap-3">
      <StorefrontProductGrid columns={3}>
        {[STORE_PRODUCTS[0]!, STORE_PRODUCTS[3]!, STORE_PRODUCTS[6]!].map(
          (p) => (
            <StorefrontProductCard
              key={p.id}
              product={p}
              variant="detailed"
              onAddToCart={(id) => setAdded(id)}
              onQuickView={() => undefined}
              locale={LOCALE}
              currency={CURRENCY}
            />
          )
        )}
      </StorefrontProductGrid>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {added
          ? `Added ${STORE_PRODUCTS.find((p) => p.id === added)?.name}`
          : " "}
      </p>
    </div>
  )
}
