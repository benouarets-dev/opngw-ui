"use client"

import * as React from "react"

import { VariantPicker } from "@/components/opngw/variant-picker"
import { SHIRT_OPTIONS, SHIRT_VARIANTS } from "@/examples/storefront"

/** Image swatches for the colour and small buttons, with a low-stock threshold of 3. */
export default function ImageSwatches() {
  const [selected, setSelected] = React.useState<Record<string, string>>({
    Colour: "White",
    Size: "S",
  })
  return (
    <VariantPicker
      size="sm"
      lowStockThreshold={3}
      options={SHIRT_OPTIONS.map((o) =>
        o.name === "Colour" ? { ...o, display: "image" as const } : o
      )}
      variants={SHIRT_VARIANTS}
      selected={selected}
      onSelectedChange={setSelected}
      className="w-full max-w-sm"
    />
  )
}
