"use client"

import * as React from "react"

import {
  PageRenderer,
  type PageSection,
} from "@/components/opngw/page-renderer"
import { sampleProps } from "@/examples/sections"

const SECTIONS: PageSection[] = [
  { id: "hero", type: "hero", props: sampleProps("hero", "centered") },
  { id: "stats", type: "stats", props: sampleProps("stats", "cards") },
  { id: "legacy", type: "carousel-2019", props: {} },
  { id: "cta", type: "cta", props: sampleProps("cta", "simple") },
]

/**
 * Editing mode: with `onSelect` the sections become selectable (click, or Tab to the type label
 * and Enter); links do not navigate. An unknown type renders a notice instead of failing.
 */
export default function PageRendererEditing() {
  const [selected, setSelected] = React.useState("stats")
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="text-sm text-muted-foreground" role="status">
        Selected:{" "}
        <span className="font-medium text-foreground">{selected}</span>
      </p>
      <div className="w-full overflow-hidden rounded-lg border">
        <PageRenderer
          sections={SECTIONS}
          selectedId={selected}
          onSelect={setSelected}
        />
      </div>
    </div>
  )
}
