import {
  AgentAvatar,
  AgentName,
  AgentStatusBadge,
} from "@/components/opngw/agent-avatar"
import { AGENTS, HUMANS } from "@/examples/agents"

/** Agents as coloured tiles with a bot mark, humans as initials, each with a state dot. */
export default function AgentAvatarDemo() {
  const team = [HUMANS[1]!, ...AGENTS.slice(0, 5)]
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-wrap items-end gap-3">
        <AgentAvatar agent={AGENTS[0]!} status="working" size="lg" />
        <AgentAvatar agent={AGENTS[2]!} status="waiting" />
        <AgentAvatar agent={AGENTS[5]!} status="error" size="sm" />
        <AgentAvatar agent={HUMANS[0]!} size="lg" />
        <AgentAvatar agent={HUMANS[1]!} />
      </div>
      <ul className="flex flex-col gap-3">
        {team.map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-3">
            <AgentName agent={a} status={a.status} size="md" />
            {a.kind !== "human" && <AgentStatusBadge status={a.status} />}
          </li>
        ))}
      </ul>
    </div>
  )
}
