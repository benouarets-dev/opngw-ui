"use client"

import { PauseIcon, PlayIcon } from "lucide-react"
import * as React from "react"

import { AgentAvatar, AgentStatusBadge } from "@/components/opngw/agent-avatar"
import { AgentConfigEditor } from "@/components/opngw/agent-config-editor"
import { AgentTaskBoard } from "@/components/opngw/agent-task-board"
import { BudgetMeter } from "@/components/opngw/budget-meter"
import { HeartbeatTimeline } from "@/components/opngw/heartbeat-timeline"
import { PageHeader } from "@/components/opngw/page-header"
import { RunTranscript } from "@/components/opngw/run-transcript"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Button } from "@/components/ui/button"
import {
  AGENTS,
  AgentsFrame,
  BUDGETS,
  MODEL_OPTIONS,
  NOW,
  PEOPLE,
  PIXEL_CONFIG,
  TOOLS,
} from "@/examples/agents"
import { RUN_PIXEL } from "@/examples/agents-runs"
import {
  AGENT_TASKS,
  HEARTBEAT_FROM,
  HEARTBEAT_TO,
  HEARTBEATS,
  TASK_COLUMNS,
} from "@/examples/agents-work"

import { MockLink } from "./mock"

/**
 * One agent's page: name, role, state and pause, then tabs for its latest run, its heartbeats,
 * its tasks, its budget and its configuration.
 */
export default function AgentDetailBlock() {
  const pixel = AGENTS.find((a) => a.id === "pixel")!
  const [paused, setPaused] = React.useState(false)
  const status = paused ? "paused" : pixel.status
  return (
    <AgentsFrame current="Dashboard">
      <PageHeader
        icon={<AgentAvatar agent={pixel} size="lg" />}
        title={pixel.name}
        description={`${pixel.role} · reports to Forge · ${pixel.model}`}
        badge={<AgentStatusBadge status={status} />}
        actions={
          <Button variant="outline" onClick={() => setPaused((p) => !p)}>
            {paused ? <PlayIcon /> : <PauseIcon />}
            {paused ? "Resume" : "Pause"}
          </Button>
        }
      />
      <UnderlineTabs defaultValue="run">
        <UnderlineTabsList aria-label="Agent">
          <UnderlineTabsTrigger value="run">Latest run</UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="heartbeats">
            Heartbeats
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger
            value="tasks"
            count={AGENT_TASKS.filter((t) => t.assignee?.id === "pixel").length}
          >
            Tasks
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="budget">Budget</UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="config">
            Configuration
          </UnderlineTabsTrigger>
        </UnderlineTabsList>
        <UnderlineTabsContent value="run" className="pt-3">
          <RunTranscript run={RUN_PIXEL} linkAs={MockLink} />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="heartbeats" className="pt-3">
          <HeartbeatTimeline
            agents={HEARTBEATS.filter((h) => h.agent.id === "pixel")}
            from={HEARTBEAT_FROM}
            to={HEARTBEAT_TO}
            now={NOW}
            linkAs={MockLink}
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="tasks" className="pt-3">
          <AgentTaskBoard
            columns={TASK_COLUMNS}
            tasks={AGENT_TASKS}
            defaultAssignee="pixel"
            linkAs={MockLink}
            className="h-[34rem]"
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="budget" className="pt-3">
          <BudgetMeter
            scopes={BUDGETS.filter(
              (b) => b.id === "a-pixel" || b.id === "p-sync"
            )}
            period="December 2026"
            className="max-w-xl"
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="config" className="pt-3">
          <AgentConfigEditor
            defaultValue={PIXEL_CONFIG}
            models={MODEL_OPTIONS}
            tools={TOOLS}
            people={PEOPLE.filter((p) => p.id !== "pixel")}
            now={NOW}
            onSave={() => new Promise((resolve) => setTimeout(resolve, 600))}
          />
        </UnderlineTabsContent>
      </UnderlineTabs>
    </AgentsFrame>
  )
}
