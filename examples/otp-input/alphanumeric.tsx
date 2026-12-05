"use client"

import { OtpInput } from "@/components/opngw/otp-input"

/** An alphanumeric recovery code, upper-cased; small and an invalid state. */
export default function OtpInputAlphanumeric() {
  return (
    <div className="flex flex-col gap-3">
      <OtpInput
        aria-label="Recovery code"
        mode="alphanumeric"
        length={8}
        groupSize={4}
      />
      <OtpInput
        aria-label="Invalid code"
        size="sm"
        aria-invalid
        defaultValue="1234"
      />
    </div>
  )
}
