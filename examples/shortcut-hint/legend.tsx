"use client"

import { SearchIcon } from "lucide-react"

import {
  ShortcutLegend,
  ShortcutTooltip,
} from "@/components/opngw/shortcut-hint"
import { Button } from "@/components/ui/button"

/** A tooltip with a shortcut, a footer bar of hints and a list. */
export default function ShortcutHintLegend() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <ShortcutTooltip label="Search" keys="mod+k">
        <Button variant="outline" size="icon" aria-label="Search">
          <SearchIcon />
        </Button>
      </ShortcutTooltip>
      <div className="overflow-hidden rounded-xl border">
        <div className="h-24" />
        <ShortcutLegend
          layout="bar"
          items={[
            { keys: "up+down", label: "to move" },
            { keys: "enter", label: "to open" },
            { keys: "esc", label: "to close" },
          ]}
        />
      </div>
      <ShortcutLegend
        layout="list"
        items={[
          { keys: "c", label: "New comment" },
          { keys: "e", label: "Edit" },
          { keys: "mod+enter", label: "Send" },
        ]}
      />
    </div>
  )
}
