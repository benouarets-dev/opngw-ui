import { GoalTree } from "@/components/opngw/goal-tree"
import { GOALS } from "@/examples/agents-work"

/**
 * The mission, its three goals and their projects with progress rolled up from the tasks,
 * owners, states and due dates. Open a project to see its tasks.
 */
export default function GoalTreeDemo() {
  return <GoalTree nodes={GOALS} className="w-full" />
}
