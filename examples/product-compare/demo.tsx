"use client"

import * as React from "react"

import { ProductCompare } from "@/components/opngw/product-compare"
import {
  COMPARE_ATTRIBUTES,
  CURRENCY,
  LOCALE,
  storeProduct,
} from "@/examples/storefront"

/** Three jackets and shoes side by side; "Only show differences" hides rows that agree. */
export default function ProductCompareDemo() {
  const [ids, setIds] = React.useState(["p6", "p7", "p9"])
  return (
    <ProductCompare
      className="w-full"
      products={ids.map(storeProduct)}
      attributes={COMPARE_ATTRIBUTES}
      onRemove={(id) => setIds((l) => l.filter((x) => x !== id))}
      onAddToCart={() => undefined}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
