"use client"

import { WidgetFrame } from "@/components/opngw/widget-frame"

/** The loading, empty and error states. */
export default function WidgetFrameStates() {
  return (
    <div className="grid w-full gap-4 md:grid-cols-3">
      <WidgetFrame title="Requests" state="loading" />
      <WidgetFrame title="Errors" state="empty" />
      <WidgetFrame title="Latency" state="error" onRetry={() => {}} />
    </div>
  )
}
