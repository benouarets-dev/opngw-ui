import {
  EnvelopeList,
  EnvelopeStatusBadge,
  type EnvelopeStatus,
} from "@/components/opngw/envelope-status"

const STATUSES: EnvelopeStatus[] = [
  "draft",
  "sent",
  "viewed",
  "partially-signed",
  "completed",
  "declined",
  "expired",
  "voided",
]

/**
 * Every status as a badge, e.g. in a table cell, and an envelope list without envelopes: its
 * empty text shows. Only data is passed, so it renders from a Server Component.
 */
export default function EnvelopeStatusBadgesAndEmpty() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((status) => (
          <EnvelopeStatusBadge key={status} status={status} />
        ))}
      </div>
      <EnvelopeList envelopes={[]} />
    </div>
  )
}
