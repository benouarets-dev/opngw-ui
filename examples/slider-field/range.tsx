"use client"

import { SliderField } from "@/components/opngw/slider-field"

/** A range with two fields: autoscaling between a minimum and a maximum of instances. */
export default function SliderFieldRange() {
  return (
    <SliderField
      aria-label="Instances"
      defaultValue={[2, 8]}
      min={1}
      max={16}
      marks={[
        { value: 1, label: "1" },
        { value: 4, label: "4" },
        { value: 8, label: "8" },
        { value: 12, label: "12" },
        { value: 16, label: "16" },
      ]}
      showInputs
      className="max-w-md"
    />
  )
}
