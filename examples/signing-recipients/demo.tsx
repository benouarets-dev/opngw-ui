"use client"

import * as React from "react"

import {
  SigningRecipients,
  type SigningRecipientsValue,
} from "@/components/opngw/signing-recipients"
import { SAMPLE_RECIPIENTS } from "@/examples/signing"

/** Two signers in order and a CC; drag the handles (or use the arrow keys) to reorder. */
export default function SigningRecipientsDemo() {
  const [value, setValue] = React.useState<SigningRecipientsValue>({
    recipients: SAMPLE_RECIPIENTS,
    order: "sequential",
    subject: "Please sign: service agreement",
    message: "",
  })
  return (
    <SigningRecipients
      value={value}
      onChange={setValue}
      className="w-full max-w-3xl"
    />
  )
}
