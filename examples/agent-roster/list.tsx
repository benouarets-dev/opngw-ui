import { AgentRoster } from "@/components/opngw/agent-roster"
import { AGENTS, HUMANS, NOW } from "@/examples/agents"

/**
 * A read-only list of everyone, humans included: without `onPause` and `onResume` there are no
 * checkboxes; in narrow containers the rows stack.
 */
export default function AgentRosterList() {
  return (
    <AgentRoster
      agents={[...HUMANS, ...AGENTS]}
      now={NOW}
      defaultView="list"
      className="w-full"
    />
  )
}
