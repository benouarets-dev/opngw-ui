"use client"

import * as React from "react"

import { ProductCarousel } from "@/components/opngw/product-carousel"
import { Button } from "@/components/ui/button"
import { CURRENCY, LOCALE, STORE_PRODUCTS } from "@/examples/storefront"

/** "You may also like": a row of detailed cards with arrow buttons, swipe and a View all link. */
export default function ProductCarouselDemo() {
  const [wished, setWished] = React.useState<string[]>([])
  return (
    <ProductCarousel
      className="w-full"
      title="You may also like"
      action={
        <Button variant="link" size="sm">
          View all
        </Button>
      }
      products={STORE_PRODUCTS.slice(2, 10)}
      cardVariant="detailed"
      onAddToCart={() => undefined}
      wished={wished}
      onToggleWishlist={(id) =>
        setWished((w) =>
          w.includes(id) ? w.filter((x) => x !== id) : [...w, id]
        )
      }
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
