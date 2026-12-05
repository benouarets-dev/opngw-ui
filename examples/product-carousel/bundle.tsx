"use client"

import * as React from "react"

import { FrequentlyBoughtTogether } from "@/components/opngw/product-carousel"
import { CURRENCY, LOCALE, storeProduct } from "@/examples/storefront"

/** Frequently bought together with a 10% bundle discount; untick a companion to drop it. */
export default function BundleExample() {
  const [added, setAdded] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <FrequentlyBoughtTogether
        product={storeProduct("p1")}
        companions={[storeProduct("p8"), storeProduct("p3")]}
        bundleDiscount={10}
        onAddBundle={setAdded}
        locale={LOCALE}
        currency={CURRENCY}
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {added.length ? `Added ${added.length} products` : " "}
      </p>
    </div>
  )
}
