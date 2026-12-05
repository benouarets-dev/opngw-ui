"use client"

import { FeedbackWidget } from "@/components/opngw/feedback-widget"

/** The other scales: stars, thumbs and a 0–10 NPS question. */
export default function FeedbackWidgetScales() {
  return (
    <div className="grid w-full gap-4 md:grid-cols-3">
      <FeedbackWidget
        scale="stars"
        title="Rate this guide"
        onSubmit={() => {}}
      />
      <FeedbackWidget
        scale="thumbs"
        title="Was this helpful?"
        onSubmit={() => {}}
      />
      <FeedbackWidget
        scale="nps"
        requireRating
        title="How likely are you to recommend opngw?"
        onSubmit={() => {}}
      />
    </div>
  )
}
