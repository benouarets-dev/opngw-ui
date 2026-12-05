"use client"

import * as React from "react"

import {
  EmailSequence,
  type SequenceStatus,
  type SequenceStep,
} from "@/components/opngw/email-sequence"
import { SEQUENCE_TEMPLATES } from "@/examples/crm"

/** A new, empty draft: add the first step with the + button. */
export default function EmailSequenceNew() {
  const [steps, setSteps] = React.useState<SequenceStep[]>([])
  const [status, setStatus] = React.useState<SequenceStatus>("draft")
  return (
    <EmailSequence
      className="w-full max-w-2xl"
      name="Enterprise ABM"
      status={status}
      onStatusChange={setStatus}
      steps={steps}
      onStepsChange={setSteps}
      templates={SEQUENCE_TEMPLATES}
      view="steps"
    />
  )
}
