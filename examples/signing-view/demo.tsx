"use client"

import * as React from "react"

import {
  SigningView,
  type SigningResult,
} from "@/components/opngw/signing-view"
import {
  SAMPLE_PDF,
  SAMPLE_RECIPIENTS,
  SAMPLE_TEMPLATE,
} from "@/examples/signing"

/** Daniel's part of the sample agreement: choices, e-mail, checkbox, initials and signature. */
export default function SigningViewDemo() {
  const [result, setResult] = React.useState<SigningResult | null>(null)
  if (result) {
    return (
      <p className="text-sm">
        Signed {Object.keys(result.signatures).length} fields and filled{" "}
        {Object.keys(result.values).length} values.
      </p>
    )
  }
  return (
    <SigningView
      src={SAMPLE_PDF}
      template={SAMPLE_TEMPLATE}
      recipient={SAMPLE_RECIPIENTS[1]}
      recipients={SAMPLE_RECIPIENTS}
      onComplete={setResult}
      onDecline={() => {}}
      zoom={1}
      className="h-[40rem] w-full overflow-hidden rounded-xl border"
    />
  )
}
