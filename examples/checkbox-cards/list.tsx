"use client"

import { CheckboxCards } from "@/components/opngw/checkbox-cards"
import { channelChoices } from "@/examples/standard"

/** A list with at most two checked cards. */
export default function CheckboxCardsList() {
  return (
    <CheckboxCards
      aria-label="Channels"
      choices={channelChoices}
      layout="list"
      max={2}
      className="max-w-md"
    />
  )
}
