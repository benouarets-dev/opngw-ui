"use client"

import * as React from "react"

import {
  EmailSequence,
  type SequenceEnrollment,
  type SequenceStatus,
  type SequenceStep,
} from "@/components/opngw/email-sequence"
import { ENROLLMENTS, SEQUENCE_STEPS, SEQUENCE_TEMPLATES } from "@/examples/crm"

/**
 * A sequence with emails, waits, a LinkedIn task and a condition branch, per-step stats, templates
 * and variables with preview (edit a step), the enrollment list and pause / resume.
 */
export default function EmailSequenceDemo() {
  const [steps, setSteps] = React.useState<SequenceStep[]>(SEQUENCE_STEPS)
  const [status, setStatus] = React.useState<SequenceStatus>("active")
  const [enrollments, setEnrollments] =
    React.useState<SequenceEnrollment[]>(ENROLLMENTS)
  return (
    <EmailSequence
      className="w-full"
      name="Outbound: Mid-market platform teams"
      status={status}
      onStatusChange={setStatus}
      steps={steps}
      onStepsChange={setSteps}
      templates={SEQUENCE_TEMPLATES}
      enrollments={enrollments}
      onEnroll={() => {}}
      onEnrollmentAction={(ids, action) =>
        setEnrollments((l) =>
          action === "unenroll"
            ? l.filter((e) => !ids.includes(e.id))
            : l.map((e) =>
                ids.includes(e.id)
                  ? { ...e, status: action === "pause" ? "paused" : "active" }
                  : e
              )
        )
      }
    />
  )
}
