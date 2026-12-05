import { GoalTree } from "@/components/opngw/goal-tree"
import { GOALS_ONLY } from "@/examples/agents-work"

/** Goals and projects only, in a narrow column: the details wrap under each title. */
export default function GoalTreeSidebar() {
  return (
    <GoalTree
      nodes={GOALS_ONLY}
      labels={{ label: "Goals and projects" }}
      className="w-full max-w-sm"
    />
  )
}
