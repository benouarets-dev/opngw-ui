import { AgentConfigEditor } from "@/components/opngw/agent-config-editor"
import { MODEL_OPTIONS, NOW, PEOPLE, TOOLS } from "@/examples/agents"

/** Hiring a new agent: an empty role with a cheap model, no tools and no heartbeat yet. */
export default function AgentConfigEditorHire() {
  return (
    <AgentConfigEditor
      defaultValue={{
        name: "",
        role: "",
        instructions: "",
        model: "orbit-mini",
        tools: [],
        heartbeat: false,
        schedule: "0 9 * * 1-5",
        budget: 50,
        hardStop: true,
        escalateTo: "tobin",
      }}
      models={MODEL_OPTIONS}
      tools={TOOLS.filter((t) => t.group !== "Money")}
      people={PEOPLE}
      now={NOW}
      labels={{ save: "Hire agent" }}
      className="w-full max-w-3xl"
    />
  )
}
