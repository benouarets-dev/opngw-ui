"use client"

import { FeedbackWidget } from "@/components/opngw/feedback-widget"

/** `variant="popover"`: a "Feedback" button in the top bar that opens the form. */
export default function FeedbackWidgetPopover() {
  return <FeedbackWidget variant="popover" scale="stars" onSubmit={() => {}} />
}
