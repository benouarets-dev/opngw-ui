"use client"

import { GoalTree } from "@/components/opngw/goal-tree"
import { PageHeader } from "@/components/opngw/page-header"
import { AgentsFrame, COMPANY } from "@/examples/agents"
import { GOALS } from "@/examples/agents-work"

import { MockLink } from "./mock"

/**
 * The goal tree: the company mission, its goals, their projects and tasks with progress rolled
 * up from the tasks, owners, states and due dates.
 */
export default function AgentsGoalsBlock() {
  return (
    <AgentsFrame current="Goals">
      <PageHeader title="Goals" description={COMPANY.mission} />
      <GoalTree nodes={GOALS} linkAs={MockLink} />
    </AgentsFrame>
  )
}
