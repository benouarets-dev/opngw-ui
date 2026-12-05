"use client"

import { ViewToggle } from "@/components/opngw/view-toggle"

/** The grid view is active; each option links to `?view=`. */
export default function ViewToggleDemo() {
  return <ViewToggle view="grid" href={(view) => `?view=${view}`} />
}
