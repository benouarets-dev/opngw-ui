import { AgentTaskBoard } from "@/components/opngw/agent-task-board"
import { AGENT_TASKS, TASK_COLUMNS } from "@/examples/agents-work"

/**
 * The company's tickets by state, each with the goal it serves and the agent on it. Filter by
 * assignee or show only the tasks that wait for an approval; move cards by dragging or with
 * their `…` menu.
 */
export default function AgentTaskBoardDemo() {
  return (
    <AgentTaskBoard
      columns={TASK_COLUMNS}
      tasks={AGENT_TASKS}
      className="h-[38rem] w-full"
    />
  )
}
