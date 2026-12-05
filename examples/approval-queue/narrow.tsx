import { ApprovalQueue } from "@/components/opngw/approval-queue"
import { NOW, who } from "@/examples/agents"
import { APPROVALS } from "@/examples/agents-runs"

/** In a sidebar-wide panel the list comes first; a request opens in its place with a back button. */
export default function ApprovalQueueNarrow() {
  return (
    <ApprovalQueue
      requests={APPROVALS}
      reviewer={who("mira")}
      now={NOW}
      className="w-full max-w-sm"
    />
  )
}
