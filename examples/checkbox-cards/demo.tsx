"use client"

import { CheckboxCards } from "@/components/opngw/checkbox-cards"
import { channelChoices } from "@/examples/standard"

/** Notification channels; one is disabled, one has a badge. */
export default function CheckboxCardsDemo() {
  return (
    <CheckboxCards
      aria-label="Channels"
      name="channels"
      choices={channelChoices}
      defaultValue={["email"]}
      columns={2}
      className="max-w-2xl"
    />
  )
}
