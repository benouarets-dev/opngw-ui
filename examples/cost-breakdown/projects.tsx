import { CostBreakdown } from "@/components/opngw/cost-breakdown"
import { AGENTS, COSTS, MODELS, PROJECTS } from "@/examples/agents"

/** Spend per project against project budgets, starting on the table view. */
export default function CostBreakdownProjects() {
  return (
    <CostBreakdown
      entries={COSTS}
      agents={AGENTS}
      models={MODELS}
      projects={PROJECTS}
      limits={{ planner: 300, sync: 450, growth: 400, ops: 500 }}
      dimensions={["project", "model"]}
      defaultDimension="project"
      labels={{ title: "Spend by project" }}
      className="w-full max-w-2xl"
    />
  )
}
