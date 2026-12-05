import {
  AgentAvatar,
  type AgentStatus,
  AgentStatusBadge,
} from "@/components/opngw/agent-avatar"
import { AGENTS } from "@/examples/agents"

const STATUSES: AgentStatus[] = [
  "idle",
  "working",
  "waiting",
  "paused",
  "error",
]

/** Every state as a badge (icon and label) and as the corner dot of an avatar, translated. */
export default function AgentAvatarStatuses() {
  return (
    <div className="grid w-full max-w-md gap-6 sm:grid-cols-2">
      <ul className="flex flex-col gap-2">
        {STATUSES.map((s) => (
          <li key={s}>
            <AgentStatusBadge status={s} />
          </li>
        ))}
      </ul>
      <ul className="flex flex-col gap-2" lang="de">
        {STATUSES.map((s, i) => (
          <li key={s} className="flex items-center gap-2">
            <AgentAvatar
              agent={AGENTS[i]!}
              status={s}
              size="sm"
              labels={{
                idle: "Bereit",
                working: "Arbeitet",
                waiting: "Wartet auf Freigabe",
                paused: "Pausiert",
                error: "Fehler",
              }}
            />
            <AgentStatusBadge
              status={s}
              labels={{
                idle: "Bereit",
                working: "Arbeitet",
                waiting: "Wartet auf Freigabe",
                paused: "Pausiert",
                error: "Fehler",
              }}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
