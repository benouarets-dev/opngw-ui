"use client"

import * as React from "react"

import { CompareTray } from "@/components/opngw/product-compare"
import { storeProduct } from "@/examples/storefront"

/** The compare tray with two of four slots filled. */
export default function CompareTrayExample() {
  const [ids, setIds] = React.useState(["p1", "p8"])
  return (
    <div className="w-full max-w-xl">
      {ids.length === 0 && (
        <p className="text-sm text-muted-foreground">Tray cleared.</p>
      )}
      <CompareTray
        products={ids.map(storeProduct)}
        onRemove={(id) => setIds((l) => l.filter((x) => x !== id))}
        onClear={() => setIds([])}
        onCompare={() => undefined}
      />
    </div>
  )
}
