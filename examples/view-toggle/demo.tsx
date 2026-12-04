"use client"

import { ViewToggle } from "@/components/opngw/view-toggle"

export default function ViewToggleDemo() {
  return <ViewToggle view="grid" href={(view) => `?view=${view}`} />
}
