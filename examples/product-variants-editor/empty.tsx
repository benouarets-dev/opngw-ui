"use client"

import { ProductVariantsEditor } from "@/components/opngw/product-variants-editor"

/** Starting from scratch: add an option, type values with Enter, and the matrix appears. */
export default function ProductVariantsEditorEmpty() {
  return (
    <ProductVariantsEditor
      className="w-full"
      defaultPrice={2500}
      skuPrefix="NEW"
    />
  )
}
