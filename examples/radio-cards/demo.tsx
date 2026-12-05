"use client"

import { RadioCards } from "@/components/opngw/radio-cards"
import { planChoices } from "@/examples/standard"

/** Plans as cards with icon, description and a price badge. */
export default function RadioCardsDemo() {
  return (
    <RadioCards
      aria-label="Plan"
      name="plan"
      choices={planChoices}
      defaultValue="pro"
      className="max-w-3xl"
    />
  )
}
