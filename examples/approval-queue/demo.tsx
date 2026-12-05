import { ApprovalQueue } from "@/components/opngw/approval-queue"
import { NOW, who } from "@/examples/agents"
import { APPROVALS } from "@/examples/agents-runs"

/**
 * The founder's approvals inbox: a budget raise after a hard stop, a risky credential rotation
 * with its exact action, a hire and a marketing budget. Approve, reject or comment; the audit
 * trail grows with each decision.
 */
export default function ApprovalQueueDemo() {
  return (
    <ApprovalQueue
      requests={APPROVALS}
      reviewer={who("mira")}
      now={NOW}
      className="w-full"
    />
  )
}
