"use client"

import { RadioCards } from "@/components/opngw/radio-cards"
import { planChoices } from "@/examples/standard"

/** The same choices as a list, without the radio circle. */
export default function RadioCardsList() {
  return (
    <RadioCards
      aria-label="Plan"
      choices={planChoices}
      defaultValue="hobby"
      layout="list"
      indicator={false}
      className="max-w-md"
    />
  )
}
