"use client"

import { PasswordInput } from "@/components/opngw/password-input"

/** A new password with the strength meter and the rules checklist; try Caps Lock. */
export default function PasswordInputDemo() {
  return (
    <PasswordInput
      aria-label="New password"
      autoComplete="new-password"
      showStrength
      className="max-w-sm"
    />
  )
}
