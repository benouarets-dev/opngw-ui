import { CostBreakdown } from "@/components/opngw/cost-breakdown"
import { AGENTS, COSTS, LIMITS, MODELS, PROJECTS } from "@/examples/agents"

/**
 * Month-to-date spend by agent, stacked by model, with each agent's budget as a tick; the tabs
 * group by model or project and the table toggle lists the numbers.
 */
export default function CostBreakdownDemo() {
  return (
    <CostBreakdown
      entries={COSTS}
      agents={AGENTS}
      models={MODELS}
      projects={PROJECTS}
      limits={LIMITS}
      period="December 1–5, 2026"
      className="w-full"
    />
  )
}
