import { AgentCard } from "@/components/opngw/agent-card"
import { AGENTS, NOW } from "@/examples/agents"

/** Stopped at its budget with the reason, near its limit, without a task, and loading. */
export default function AgentCardStates() {
  const rivet = AGENTS.find((a) => a.id === "rivet")!
  const quill = AGENTS.find((a) => a.id === "quill")!
  const tally = AGENTS.find((a) => a.id === "tally")!
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-3">
      <AgentCard agent={rivet} now={NOW} />
      <AgentCard agent={quill} now={NOW} />
      <AgentCard agent={tally} now={NOW} locale="de-DE" />
      <AgentCard agent={tally} now={NOW} loading />
    </div>
  )
}
