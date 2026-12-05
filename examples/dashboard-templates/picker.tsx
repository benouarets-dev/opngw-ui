"use client"

import * as React from "react"

import {
  type PickedWidget,
  WidgetPicker,
} from "@/components/opngw/dashboard-templates"

/** The widget catalogue inline: pick a metric, its chart type and width, then add it. */
export default function DashboardTemplatesPicker() {
  const [added, setAdded] = React.useState<PickedWidget[]>([])
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl border p-4">
      <WidgetPicker onAdd={(w) => setAdded((a) => [...a, w])} />
      <ul className="text-xs text-muted-foreground" aria-live="polite">
        {added.map((w, i) => (
          <li key={i}>
            {w.title} · {w.chart} · {w.size.toUpperCase()}
          </li>
        ))}
      </ul>
    </div>
  )
}
