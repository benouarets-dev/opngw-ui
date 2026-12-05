"use client"

import { ApprovalQueue } from "@/components/opngw/approval-queue"
import { PageHeader } from "@/components/opngw/page-header"
import { AgentsFrame, NOW, who } from "@/examples/agents"
import { APPROVALS } from "@/examples/agents-runs"

import { MockLink } from "./mock"

/**
 * The approvals inbox of the board: requests to hire, raise budgets and run risky actions,
 * each with its details, approve, reject or comment, and the audit trail.
 */
export default function AgentsApprovalsBlock() {
  return (
    <AgentsFrame current="Approvals">
      <PageHeader
        title="Approvals"
        description="Agents ask before they hire, spend more or touch production."
      />
      <ApprovalQueue
        requests={APPROVALS}
        reviewer={who("mira")}
        now={NOW}
        linkAs={MockLink}
      />
    </AgentsFrame>
  )
}
