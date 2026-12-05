"use client"

import * as React from "react"

import { ReactionPicker } from "@/components/opngw/reaction-picker"
import { Button } from "@/components/ui/button"

/** The picker with a custom trigger: search, frequently used and categories. */
export default function ReactionPickerPicker() {
  const [picked, setPicked] = React.useState<string[]>([])
  return (
    <div className="flex items-center gap-3">
      <ReactionPicker
        onPick={(e) => setPicked((p) => [...p, e])}
        trigger={<Button variant="outline">Pick an emoji</Button>}
      />
      <span aria-live="polite" className="text-2xl">
        {picked.join(" ")}
      </span>
    </div>
  )
}
