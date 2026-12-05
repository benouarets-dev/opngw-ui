"use client"

import * as React from "react"

import { SizeGuide } from "@/components/opngw/size-guide"
import { VariantPicker } from "@/components/opngw/variant-picker"
import {
  MEASURE_TIPS,
  SHIRT_OPTIONS,
  SHIRT_VARIANTS,
  SIZE_CHART,
} from "@/examples/storefront"

/** Colour swatches and size buttons with stock state; sold-out sizes are struck through. */
export default function VariantPickerDemo() {
  const [selected, setSelected] = React.useState<Record<string, string>>({
    Colour: "Sand",
    Size: "M",
  })
  const options = SHIRT_OPTIONS.map((o) =>
    o.name === "Size"
      ? {
          ...o,
          aside: (
            <SizeGuide
              chart={SIZE_CHART}
              tips={MEASURE_TIPS}
              highlight={selected.Size}
            />
          ),
        }
      : o
  )
  return (
    <VariantPicker
      options={options}
      variants={SHIRT_VARIANTS}
      selected={selected}
      onSelectedChange={setSelected}
      className="w-full max-w-sm"
    />
  )
}
