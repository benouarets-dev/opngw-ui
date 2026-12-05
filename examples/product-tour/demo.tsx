"use client"

import * as React from "react"

import { ProductTour } from "@/components/opngw/product-tour"
import { Button } from "@/components/ui/button"

/** A four-step tour with a spotlight; → / ← / Esc work, the card flips when there is no room. */
export default function ProductTourDemo() {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border p-3">
        <span id="tour-logo" className="font-semibold">
          opngw
        </span>
        <div className="flex gap-2">
          <Button id="tour-search" variant="outline" size="sm">
            Search ⌘K
          </Button>
          <Button id="tour-new" size="sm">
            New
          </Button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <nav
          id="tour-nav"
          className="flex flex-col gap-1 rounded-xl border p-2 text-sm"
        >
          {["Overview", "Applications", "Databases", "Storage"].map((n) => (
            <span key={n} className="rounded-md px-2 py-1 hover:bg-muted">
              {n}
            </span>
          ))}
        </nav>
        <div className="flex min-h-40 items-center justify-center rounded-xl border border-dashed">
          <Button onClick={() => setOpen(true)}>Start the tour</Button>
        </div>
      </div>
      <ProductTour
        open={open}
        onOpenChange={setOpen}
        steps={[
          {
            id: "welcome",
            title: "Welcome to the console",
            body: "A quick look around: four stops, about a minute.",
          },
          {
            id: "nav",
            target: "#tour-nav",
            placement: "right",
            title: "Navigation",
            body: "Your applications, databases and storage live here.",
          },
          {
            id: "search",
            target: "#tour-search",
            placement: "bottom",
            title: "Search everything",
            body: "Press ⌘K anywhere to jump to a resource or run a command.",
          },
          {
            id: "new",
            target: "#tour-new",
            placement: "left",
            title: "Create",
            body: "Start a new application, database or bucket from here.",
          },
        ]}
      />
    </div>
  )
}
