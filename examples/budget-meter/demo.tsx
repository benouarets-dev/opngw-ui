import { BudgetMeter } from "@/components/opngw/budget-meter"
import { BUDGETS } from "@/examples/agents"

/**
 * The month's budgets: the company total with its forecast, two projects (one forecast over
 * budget) and four agents, one stopped at its hard limit.
 */
export default function BudgetMeterDemo() {
  return (
    <BudgetMeter
      scopes={BUDGETS}
      period="December 2026 · day 5 of 31"
      className="w-full max-w-xl"
    />
  )
}
