"use client"

import { ColorPicker } from "@/components/opngw/color-picker"

/** Swatches, recent colours, a hex field and the browser's colour dialog. */
export default function ColorPickerDemo() {
  return (
    <ColorPicker
      aria-label="Label colour"
      defaultValue="#3b82f6"
      className="max-w-56"
    />
  )
}
