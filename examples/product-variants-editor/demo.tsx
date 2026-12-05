"use client"

import {
  type ProductOption,
  ProductVariantsEditor,
  regenerateVariants,
} from "@/components/opngw/product-variants-editor"
import { CURRENCY, img, LOCALE } from "@/examples/commerce"

const options: ProductOption[] = [
  { id: "size", name: "Size", values: ["S", "M", "L"] },
  { id: "color", name: "Colour", values: ["Sand", "Navy"] },
]

const variants = regenerateVariants(options, [], [], {
  sku: "",
  price: 6800,
  compareAt: 8500,
  cost: 2900,
  stock: 12,
  barcode: "",
  weight: 240,
  enabled: true,
}).map((v, i) => ({
  ...v,
  stock: [12, 4, 0, 9, 15, 2][i] ?? 0,
  imageUrl: v.values[1] === "Navy" ? img("denim-jacket") : img("linen-shirt"),
}))

/** A linen shirt in three sizes and two colours: edit a row, select rows to bulk edit, filter by a value, add a Material option or reorder the options. */
export default function ProductVariantsEditorDemo() {
  return (
    <ProductVariantsEditor
      className="w-full"
      defaultValue={{ options, variants }}
      skuPrefix="LIN"
      defaultPrice={6800}
      images={[
        { url: img("linen-shirt"), alt: "Sand" },
        { url: img("linen-shirt-2"), alt: "Sand, back" },
        { url: img("denim-jacket"), alt: "Navy" },
        { url: img("cotton-tee"), alt: "Detail" },
      ]}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
