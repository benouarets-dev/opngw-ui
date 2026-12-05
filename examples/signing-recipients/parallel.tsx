"use client"

import * as React from "react"

import {
  SigningRecipients,
  type SigningRecipientsValue,
} from "@/components/opngw/signing-recipients"

/**
 * Everyone at once (`parallel`) with at most three recipients: one signer, one approver and
 * the subject and message filled in; adding stops at the limit.
 */
export default function SigningRecipientsParallel() {
  const [value, setValue] = React.useState<SigningRecipientsValue>({
    order: "parallel",
    subject: "Please approve and sign: lease renewal 2027",
    message:
      "Hi both, the renewal keeps the current terms with a 3% increase. Please review by Friday.",
    recipients: [
      {
        id: "r1",
        name: "Lena Okafor",
        email: "lena@larkspur.example",
        role: "signer",
        color: "#2563eb",
      },
      {
        id: "r2",
        name: "Tomas Ruiz",
        email: "tomas@harbourlets.example",
        role: "approver",
        color: "#d97706",
      },
    ],
  })
  return (
    <SigningRecipients
      value={value}
      onChange={setValue}
      maxRecipients={3}
      className="w-full max-w-3xl"
    />
  )
}
