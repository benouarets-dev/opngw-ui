"use client"

import { SplitView } from "@/components/opngw/split-view"

/** Side by side with a draggable divider (arrow keys on the divider, double click resets). */
export default function SplitViewDemo() {
  return (
    <SplitView
      className="h-72 w-full"
      first={
        <pre className="p-4 font-mono text-xs">{`SELECT id, email\nFROM users\nWHERE created_at > now() - '7 days'\nORDER BY id DESC;`}</pre>
      }
      second={
        <div className="p-4 text-sm text-muted-foreground">
          128 rows in 14 ms
        </div>
      }
    />
  )
}
