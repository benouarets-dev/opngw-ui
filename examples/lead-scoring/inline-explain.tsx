import { LeadList } from "@/components/opngw/lead-scoring"
import { LEADS, NOW, SCORE_FIELDS, SCORE_RULES, USERS } from "@/examples/crm"

/** Compact rows with the fit / engagement split as an inline bar, no tabs, read-only. */
export default function LeadScoringInlineExplain() {
  return (
    <LeadList
      className="w-full"
      leads={LEADS.slice(0, 12)}
      rules={SCORE_RULES}
      fields={SCORE_FIELDS}
      users={USERS}
      now={NOW}
      tabs={false}
      explain="inline"
      density="compact"
    />
  )
}
