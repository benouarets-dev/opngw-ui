"use client"

import * as React from "react"

import { OtpInput } from "@/components/opngw/otp-input"

/** Six digits in two groups; paste “123456” to fill all boxes. */
export default function OtpInputDemo() {
  const [done, setDone] = React.useState<string>()
  return (
    <div className="flex flex-col gap-2">
      <OtpInput
        aria-label="Verification code"
        groupSize={3}
        onComplete={setDone}
        onValueChange={(code) => code.length < 6 && setDone(undefined)}
      />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {done ? `Complete: ${done}` : "Enter the code from the e-mail."}
      </p>
    </div>
  )
}
