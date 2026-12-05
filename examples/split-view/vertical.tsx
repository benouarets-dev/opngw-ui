"use client"

import * as React from "react"

import { SplitView } from "@/components/opngw/split-view"
import { Button } from "@/components/ui/button"

/** Stacked panes with a controlled size and a collapse toggle. */
export default function SplitViewVertical() {
  const [size, setSize] = React.useState(60)
  const [collapsed, setCollapsed] = React.useState(false)
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center gap-2 text-sm">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? "Show editor" : "Hide editor"}
        </Button>
        <span className="text-muted-foreground tabular-nums">
          {Math.round(size)} %
        </span>
      </div>
      <SplitView
        orientation="vertical"
        className="h-80"
        size={size}
        onSizeChange={setSize}
        collapsed={collapsed}
        first={<div className="p-4 text-sm">Editor</div>}
        second={<div className="p-4 text-sm text-muted-foreground">Output</div>}
      />
    </div>
  )
}
