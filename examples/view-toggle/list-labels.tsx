"use client"

import { ViewToggle } from "@/components/opngw/view-toggle"

/** The list view is active, with translated option and group names. */
export default function ViewToggleListLabels() {
  return (
    <ViewToggle
      view="list"
      href={(view) => `?view=${view}`}
      label="Ansicht"
      labels={{ grid: "Kacheln", list: "Liste" }}
    />
  )
}
