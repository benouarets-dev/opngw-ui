"use client"

import { CollectionEditor } from "@/components/opngw/collection-editor"
import { COLLECTION_PRODUCTS, CURRENCY, LOCALE } from "@/examples/commerce"

/** An automated sale collection (tag is "sale" or price below $30): change a condition and watch the products update. */
export default function CollectionEditorDemo() {
  return (
    <CollectionEditor
      className="w-full"
      products={COLLECTION_PRODUCTS}
      defaultValue={{
        title: "Autumn sale",
        description: "Everything reduced, while stocks last.",
        type: "automated",
        match: "any",
        rules: [
          { id: "r1", field: "tag", operator: "equals", value: "sale" },
          { id: "r2", field: "price", operator: "lt", value: 3000 },
        ],
        sort: "best_selling",
        productIds: [],
      }}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
