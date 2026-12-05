"use client"

import * as React from "react"

import { VariantPicker } from "@/components/opngw/variant-picker"
import { SHIRT_OPTIONS, SHIRT_VARIANTS } from "@/examples/storefront"

/** Both options as dropdowns, for compact layouts and many values. */
export default function DropdownPicker() {
  const [selected, setSelected] = React.useState<Record<string, string>>({
    Colour: "Navy",
  })
  return (
    <VariantPicker
      options={SHIRT_OPTIONS.map((o) => ({
        ...o,
        display: "dropdown" as const,
      }))}
      variants={SHIRT_VARIANTS}
      selected={selected}
      onSelectedChange={setSelected}
      className="w-full max-w-xs"
    />
  )
}
