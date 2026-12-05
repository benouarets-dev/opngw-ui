"use client"

import * as React from "react"

import { PhoneInput } from "@/components/opngw/phone-input"

/** A country with search (try “+44” or “japan”) and the number, posted as E.164. */
export default function PhoneInputDemo() {
  const [value, setValue] = React.useState("+4915112345678")
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <PhoneInput aria-label="Phone" value={value} onValueChange={setValue} />
      <p className="text-xs text-muted-foreground">
        E.164: <code>{value || "—"}</code>
      </p>
    </div>
  )
}
