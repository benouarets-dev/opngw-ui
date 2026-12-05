"use client"

import { AgentConfigEditor } from "@/components/opngw/agent-config-editor"
import {
  MODEL_OPTIONS,
  NOW,
  PEOPLE,
  PIXEL_CONFIG,
  TOOLS,
} from "@/examples/agents"

/** Pixel's settings: instructions, model, tools (risky ones ask first), heartbeat and budget. */
export default function AgentConfigEditorDemo() {
  return (
    <AgentConfigEditor
      defaultValue={PIXEL_CONFIG}
      models={MODEL_OPTIONS}
      tools={TOOLS}
      people={PEOPLE.filter((p) => p.id !== "pixel")}
      now={NOW}
      onSave={() => new Promise((resolve) => setTimeout(resolve, 800))}
      className="w-full"
    />
  )
}
