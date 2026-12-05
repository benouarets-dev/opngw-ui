"use client"

import { SliderField } from "@/components/opngw/slider-field"

/** A single value with marks, a unit and a number field next to it. */
export default function SliderFieldDemo() {
  return (
    <SliderField
      aria-label="CPU limit"
      defaultValue={[50]}
      step={5}
      unit="%"
      marks={[0, 25, 50, 75, 100]}
      showInputs
      className="max-w-md"
    />
  )
}
