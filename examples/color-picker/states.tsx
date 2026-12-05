"use client"

import { ColorPicker } from "@/components/opngw/color-picker"

/**
 * Small, empty and disabled pickers with German labels; `recentKey={null}` turns the recent
 * colours off, e.g. for a form where the choice should not be remembered.
 */
export default function ColorPickerStates() {
  const labels = {
    placeholder: "Farbe wählen",
    swatches: "Farbfelder",
    recent: "Zuletzt",
    hex: "Hex",
    custom: "Eigene Farbe",
    invalid: "Eine Hex-Farbe wie #3b82f6",
  }
  return (
    <div className="flex w-full max-w-56 flex-col gap-3">
      <ColorPicker
        aria-label="Kalenderfarbe"
        size="sm"
        defaultValue="#16a34a"
        recentKey={null}
        labels={labels}
      />
      <ColorPicker
        aria-label="Labelfarbe"
        defaultValue={null}
        recentKey={null}
        labels={labels}
      />
      <ColorPicker
        aria-label="Markenfarbe"
        defaultValue="#7c3aed"
        disabled
        labels={labels}
      />
    </div>
  )
}
