"use client"

import * as React from "react"

import { SaveBar } from "@/components/opngw/save-bar"
import { Button } from "@/components/ui/button"

/** `position="bottom"` and `"top"` inside a scroll area, and the error state. */
export default function SaveBarPositions() {
  const [error, setError] = React.useState(false)
  return (
    <div className="grid w-full gap-4 md:grid-cols-2">
      <div className="h-56 overflow-y-auto rounded-xl border">
        <SaveBar
          position="top"
          dirty
          count={2}
          onSave={() => {}}
          onDiscard={() => {}}
        />
        <div className="h-96 p-4 text-sm text-muted-foreground">
          Scroll: the bar stays on top.
        </div>
      </div>
      <div className="h-56 overflow-y-auto rounded-xl border">
        <div className="h-96 p-4">
          <Button size="sm" variant="outline" onClick={() => setError(!error)}>
            Toggle error
          </Button>
        </div>
        <SaveBar
          position="bottom"
          dirty
          error={error}
          onSave={() => setError(false)}
        />
      </div>
    </div>
  )
}
