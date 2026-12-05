"use client"

import { BoldIcon, ItalicIcon, UnderlineIcon } from "lucide-react"
import * as React from "react"

import { SegmentedControl } from "@/components/opngw/segmented-control"

/** Several segments pressed at once; controlled. */
export default function SegmentedControlMultiple() {
  const [value, setValue] = React.useState(["bold"])
  return (
    <div className="flex items-center gap-3">
      <SegmentedControl
        aria-label="Text style"
        multiple
        iconOnly
        value={value}
        onValueChange={setValue}
        segments={[
          { value: "bold", label: "Bold", icon: BoldIcon },
          { value: "italic", label: "Italic", icon: ItalicIcon },
          { value: "underline", label: "Underline", icon: UnderlineIcon },
        ]}
      />
      <code className="text-xs text-muted-foreground">
        {JSON.stringify(value)}
      </code>
    </div>
  )
}
