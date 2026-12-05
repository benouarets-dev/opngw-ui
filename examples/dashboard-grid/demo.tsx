"use client"

import * as React from "react"

import {
  DashboardGrid,
  type DashboardLayoutItem,
} from "@/components/opngw/dashboard-grid"
import { Gauge } from "@/components/opngw/gauge"
import { Sparkline } from "@/components/opngw/sparkline"
import { WidgetFrame } from "@/components/opngw/widget-frame"
import { Button } from "@/components/ui/button"

import { hourly } from "../dashboards"

const CONTENT: Record<string, { title: string; content: React.ReactNode }> = {
  requests: {
    title: "Requests",
    content: (
      <Sparkline
        label="Requests"
        kind="area"
        values={hourly.map((h) => h.requests)}
        className="h-16 w-full"
      />
    ),
  },
  cpu: {
    title: "CPU",
    content: <Gauge label="CPU" value={46} unit="%" className="self-center" />,
  },
  errors: {
    title: "Errors",
    content: (
      <Sparkline
        label="Errors"
        values={hourly.map((h) => h.errors)}
        className="h-16 w-full"
      />
    ),
  },
  latency: {
    title: "p95 latency",
    content: (
      <Sparkline
        label="p95 latency"
        values={hourly.map((h) => h.p95)}
        className="h-16 w-full"
      />
    ),
  },
}

/** Edit mode: drag widgets to reorder, resize them S to XL, or use the buttons and arrow keys. */
export default function DashboardGridDemo() {
  const [editing, setEditing] = React.useState(true)
  const [layout, setLayout] = React.useState<DashboardLayoutItem[]>([
    { id: "requests", size: "l" },
    { id: "cpu", size: "s" },
    { id: "errors", size: "s" },
    { id: "latency", size: "xl" },
  ])
  return (
    <div className="flex w-full flex-col gap-4">
      <Button
        variant="outline"
        size="sm"
        className="self-end"
        onClick={() => setEditing(!editing)}
      >
        {editing ? "Done" : "Edit"}
      </Button>
      <DashboardGrid
        editing={editing}
        onLayoutChange={setLayout}
        widgets={layout.map((item) => ({
          ...item,
          title: CONTENT[item.id].title,
          content: (
            <WidgetFrame title={CONTENT[item.id].title}>
              {CONTENT[item.id].content}
            </WidgetFrame>
          ),
        }))}
        addSlot={
          <span className="text-sm text-muted-foreground">
            Widget picker goes here
          </span>
        }
      />
    </div>
  )
}
