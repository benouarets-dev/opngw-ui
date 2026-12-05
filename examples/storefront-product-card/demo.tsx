"use client"

import * as React from "react"

import {
  StorefrontProductCard,
  StorefrontProductGrid,
} from "@/components/opngw/storefront-product-card"
import { CURRENCY, LOCALE, STORE_PRODUCTS } from "@/examples/storefront"

/** Minimal cards in a grid: image (second image on hover), badges, name and price, a wishlist heart. */
export default function StorefrontProductCardDemo() {
  const [wished, setWished] = React.useState<string[]>(["p2"])
  return (
    <StorefrontProductGrid columns={4} className="w-full">
      {STORE_PRODUCTS.slice(0, 4).map((p) => (
        <StorefrontProductCard
          key={p.id}
          product={p}
          wished={wished.includes(p.id)}
          onToggleWishlist={(id) =>
            setWished((w) =>
              w.includes(id) ? w.filter((x) => x !== id) : [...w, id]
            )
          }
          locale={LOCALE}
          currency={CURRENCY}
        />
      ))}
    </StorefrontProductGrid>
  )
}
