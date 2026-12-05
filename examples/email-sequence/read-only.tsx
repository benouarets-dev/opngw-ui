import { EmailSequence } from "@/components/opngw/email-sequence"
import { SEQUENCE_STEPS } from "@/examples/crm"

/** Only the steps, read-only, without stats: the sequence as a reviewer sees it. */
export default function EmailSequenceReadOnly() {
  return (
    <EmailSequence
      className="w-full max-w-2xl"
      name="Webinar follow-up"
      status="paused"
      steps={SEQUENCE_STEPS.slice(0, 5)}
      view="steps"
      readOnly
      showStats={false}
    />
  )
}
