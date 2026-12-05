"use client"

import { FeedbackWidget } from "@/components/opngw/feedback-widget"

/** Inline with emoji faces, text and a screenshot slot (a generated placeholder here). */
export default function FeedbackWidgetDemo() {
  return (
    <FeedbackWidget
      className="w-full max-w-sm"
      onSubmit={() => {}}
      onCapture={() =>
        "data:image/svg+xml;utf8," +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="#e5e7eb"/><rect x="12" y="12" width="70" height="10" rx="3" fill="#2a78d6"/></svg>'
        )
      }
    />
  )
}
