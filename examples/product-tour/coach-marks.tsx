"use client"

import * as React from "react"

import { ProductTour } from "@/components/opngw/product-tour"
import { Button } from "@/components/ui/button"

/** `spotlight={false}`: coach marks with a ring only, the page stays visible; placement top. */
export default function ProductTourCoachMarks() {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="flex w-full flex-col items-center gap-6 pt-40">
      <div className="flex gap-2">
        <Button id="coach-filter" variant="outline" size="sm">
          Filter
        </Button>
        <Button id="coach-export" variant="outline" size="sm">
          Export
        </Button>
      </div>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Show what is new
      </Button>
      <ProductTour
        open={open}
        onOpenChange={setOpen}
        spotlight={false}
        steps={[
          {
            id: "filter",
            target: "#coach-filter",
            placement: "top",
            title: "New: saved filters",
            body: "Save a filter and share it with your team.",
          },
          {
            id: "export",
            target: "#coach-export",
            placement: "top",
            title: "Export to CSV",
            body: "Download exactly what you see.",
          },
        ]}
      />
    </div>
  )
}
