"use client"

import * as React from "react"

import {
  DashboardGrid,
  type DashboardLayoutItem,
} from "@/components/opngw/dashboard-grid"
import {
  DASHBOARD_TEMPLATES,
  type PickedWidget,
  TemplatePreview,
  WidgetPickerDialog,
} from "@/components/opngw/dashboard-templates"
import { WidgetFrame } from "@/components/opngw/widget-frame"

type Item = DashboardLayoutItem & PickedWidget

/**
 * A dashboard grid started from the SaaS template, in edit mode, with the widget picker as the
 * add tile; a schematic preview of the current layout sits above.
 */
export default function DashboardTemplatesGrid() {
  const [items, setItems] = React.useState<Item[]>(() =>
    DASHBOARD_TEMPLATES[0].widgets
      .slice(0, 5)
      .map((w, i) => ({ ...w, id: `w${i}` }))
  )
  return (
    <div className="flex w-full max-w-5xl flex-col gap-4">
      <TemplatePreview
        title="This dashboard"
        widgets={items}
        className="max-w-sm"
      />
      <DashboardGrid
        editing
        widgets={items.map((w) => ({
          id: w.id,
          size: w.size,
          title: w.title,
          content: (
            <WidgetFrame title={w.title} description={w.chart}>
              <div className="h-16 rounded-md bg-muted/50" />
            </WidgetFrame>
          ),
        }))}
        onLayoutChange={(layout) =>
          setItems(
            layout.map((l) => ({
              ...items.find((x) => x.id === l.id)!,
              size: l.size,
            }))
          )
        }
        addSlot={
          <WidgetPickerDialog
            onAdd={(w) =>
              setItems((xs) => [...xs, { ...w, id: `w${xs.length}-${w.type}` }])
            }
          />
        }
      />
    </div>
  )
}
