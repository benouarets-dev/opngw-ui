"use client"

import { CardInput } from "@/components/opngw/card-input"

/** Try 4242 4242 4242 4242 (Visa), 5555 5555 5555 4444 (Mastercard) or 3782 822463 10005 (Amex). */
export default function CardInputDemo() {
  return (
    <CardInput
      withName
      accepted={["visa", "mastercard", "amex", "maestro"]}
      now={new Date("2026-12-05T00:00:00Z")}
      className="w-full max-w-sm"
    />
  )
}
