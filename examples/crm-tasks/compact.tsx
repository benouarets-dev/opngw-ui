import { CrmTasks } from "@/components/opngw/crm-tasks"
import { NOW, TASKS } from "@/examples/crm"

/** Compact, ungrouped, with completed tasks, read-only: the team's list in a sidebar. */
export default function CrmTasksCompact() {
  return (
    <CrmTasks
      className="w-full max-w-md"
      tasks={TASKS.slice(0, 16)}
      now={NOW}
      density="compact"
      groupBy="none"
      showCompleted
    />
  )
}
