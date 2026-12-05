"use client"

import { DistributionBar } from "@/components/opngw/distribution-bar"
import { WidgetFrame } from "@/components/opngw/widget-frame"

import { statusClasses } from "../dashboards"

/** A widget with description, menu and content. */
export default function WidgetFrameDemo() {
  return (
    <WidgetFrame
      className="w-full max-w-md"
      title="Status codes"
      description="Last 24 hours"
      actions={[
        { label: "Open in logs", href: "#" },
        { label: "Duplicate" },
        { label: "Remove", destructive: true, separated: true },
      ]}
    >
      <DistributionBar label="Status codes" segments={statusClasses} />
    </WidgetFrame>
  )
}
