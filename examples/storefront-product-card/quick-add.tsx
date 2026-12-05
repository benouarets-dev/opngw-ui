"use client"

import * as React from "react"

import {
  StorefrontProductCard,
  StorefrontProductGrid,
} from "@/components/opngw/storefront-product-card"
import { CURRENCY, LOCALE, STORE_PRODUCTS } from "@/examples/storefront"

/** Quick-add cards: hover (always visible on phones) to pick a size, or tap + for one-size products. */
export default function QuickAddCards() {
  const [last, setLast] = React.useState("")
  return (
    <div className="flex w-full flex-col gap-3">
      <StorefrontProductGrid columns={4}>
        {[
          STORE_PRODUCTS[0]!,
          STORE_PRODUCTS[7]!,
          STORE_PRODUCTS[2]!,
          STORE_PRODUCTS[9]!,
        ].map((p) => (
          <StorefrontProductCard
            key={p.id}
            product={p}
            variant="quick-add"
            onAddToCart={(id, size) =>
              setLast(
                `${STORE_PRODUCTS.find((x) => x.id === id)?.name}${size ? `, ${size}` : ""}`
              )
            }
            locale={LOCALE}
            currency={CURRENCY}
          />
        ))}
      </StorefrontProductGrid>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {last ? `Added ${last}` : " "}
      </p>
    </div>
  )
}
