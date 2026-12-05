"use client"

import * as React from "react"

import { SigningView } from "@/components/opngw/signing-view"
import {
  SAMPLE_PDF,
  SAMPLE_RECIPIENTS,
  SAMPLE_TEMPLATE,
} from "@/examples/signing"

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("de-DE", { dateStyle: "medium" }).format(date)

/**
 * Maya's part, the first signer: fewer fields, German dates in "Date signed" fields, and no
 * decline button because `onDecline` is left out.
 */
export default function SigningViewFirstSigner() {
  const [done, setDone] = React.useState(false)
  if (done) return <p className="text-sm">Maya signed. Daniel is next.</p>
  return (
    <SigningView
      src={SAMPLE_PDF}
      template={SAMPLE_TEMPLATE}
      recipient={SAMPLE_RECIPIENTS[0]}
      recipients={SAMPLE_RECIPIENTS}
      formatDate={formatDate}
      onComplete={() => setDone(true)}
      zoom={0.9}
      className="h-[36rem] w-full overflow-hidden rounded-xl border"
    />
  )
}
