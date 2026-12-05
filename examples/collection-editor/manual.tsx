"use client"

import { CollectionEditor } from "@/components/opngw/collection-editor"
import { COLLECTION_PRODUCTS, CURRENCY, LOCALE } from "@/examples/commerce"

/** A hand-picked gift guide in merchandising order: drag rows or use the arrows, add and remove products. */
export default function CollectionEditorManual() {
  return (
    <CollectionEditor
      className="w-full"
      products={COLLECTION_PRODUCTS}
      defaultValue={{
        title: "Gift guide",
        description: "",
        type: "manual",
        match: "all",
        rules: [],
        sort: "manual",
        productIds: ["p5", "p2", "p12", "p4"],
      }}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
