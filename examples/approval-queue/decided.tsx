import { ApprovalQueue } from "@/components/opngw/approval-queue"
import { NOW, who } from "@/examples/agents"
import { APPROVALS } from "@/examples/agents-runs"

/** All requests, opened on an approved strategy change with the founder's comment in the trail. */
export default function ApprovalQueueDecided() {
  return (
    <ApprovalQueue
      requests={APPROVALS}
      reviewer={who("tobin")}
      now={NOW}
      defaultFilter="all"
      defaultSelected="ap-2"
      className="w-full"
    />
  )
}
