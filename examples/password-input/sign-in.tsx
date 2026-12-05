"use client"

import { PasswordInput } from "@/components/opngw/password-input"

/** A sign-in field: only the reveal toggle and the Caps Lock hint. */
export default function PasswordInputSignIn() {
  return (
    <PasswordInput
      aria-label="Password"
      defaultValue="correct horse"
      className="max-w-sm"
    />
  )
}
