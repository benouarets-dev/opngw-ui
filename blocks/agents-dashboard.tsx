"use client"

import * as React from "react"

import { ActivityFeed } from "@/components/opngw/activity-feed"
import type { AgentSummary } from "@/components/opngw/agent-avatar"
import { AgentCard } from "@/components/opngw/agent-card"
import { ApprovalQueue } from "@/components/opngw/approval-queue"
import { BudgetMeter } from "@/components/opngw/budget-meter"
import { CostBreakdown } from "@/components/opngw/cost-breakdown"
import { OrgChart } from "@/components/opngw/org-chart"
import { PageHeader } from "@/components/opngw/page-header"
import {
  ACTIVITY,
  AGENTS,
  AgentsFrame,
  BUDGETS,
  COMPANY,
  COSTS,
  HUMANS,
  LIMITS,
  MODELS,
  NOW,
  PROJECTS,
  who,
} from "@/examples/agents"
import { APPROVALS } from "@/examples/agents-runs"

import { MockLink } from "./mock"

/**
 * The company at a glance: the mission with agents working, waiting and stopped, the agents
 * that are running now (pause and resume), pending approvals, the month's budgets and spend
 * by agent, the org chart and today's activity.
 */
export default function AgentsDashboardBlock() {
  const [agents, setAgents] = React.useState<AgentSummary[]>(AGENTS)
  const set = (id: string, status: AgentSummary["status"]) =>
    setAgents((list) => list.map((a) => (a.id === id ? { ...a, status } : a)))
  const count = (s: AgentSummary["status"]) =>
    agents.filter((a) => a.status === s).length
  const active = agents.filter(
    (a) =>
      a.status === "working" || a.status === "waiting" || a.status === "error"
  )
  const spend = agents.reduce((s, a) => s + (a.spend ?? 0), 0)
  return (
    <AgentsFrame current="Dashboard">
      <PageHeader
        title={COMPANY.name}
        description={COMPANY.mission}
        stats={[
          { label: "Working", value: count("working") },
          { label: "Waiting for approval", value: count("waiting") },
          { label: "Stopped", value: count("error") + count("paused") },
          {
            label: "Spend this month",
            value: new Intl.NumberFormat("en-US", {
              style: "currency",
              currency: "USD",
            }).format(spend),
            hint: "of $1,800.00",
          },
        ]}
      />
      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section
          aria-labelledby="running"
          className="flex min-w-0 flex-col gap-3"
        >
          <h2 id="running" className="text-sm font-semibold">
            Active now
          </h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3">
            {active.map((a) => (
              <AgentCard
                key={a.id}
                agent={a}
                now={NOW}
                linkAs={MockLink}
                onPause={(id) => set(id, "paused")}
                onResume={(id) => set(id, "idle")}
              />
            ))}
          </div>
        </section>
        <BudgetMeter
          scopes={BUDGETS.slice(0, 5)}
          period="December 2026 · day 5 of 31"
          linkAs={MockLink}
        />
      </div>
      <section
        aria-labelledby="approvals"
        className="flex min-w-0 flex-col gap-3"
      >
        <h2 id="approvals" className="text-sm font-semibold">
          Approvals
        </h2>
        <ApprovalQueue
          requests={APPROVALS}
          reviewer={who("mira")}
          now={NOW}
          linkAs={MockLink}
        />
      </section>
      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <CostBreakdown
          entries={COSTS}
          agents={agents}
          models={MODELS}
          projects={PROJECTS}
          limits={LIMITS}
          period="December 1–5, 2026"
          linkAs={MockLink}
        />
        <section
          aria-labelledby="activity"
          className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4"
        >
          <h2 id="activity" className="text-sm font-semibold">
            Activity
          </h2>
          <ActivityFeed days={ACTIVITY} linkAs={MockLink} />
        </section>
      </div>
      <section aria-labelledby="org" className="flex min-w-0 flex-col gap-3">
        <h2 id="org" className="text-sm font-semibold">
          Org chart
        </h2>
        <OrgChart people={[...HUMANS, ...agents]} linkAs={MockLink} />
      </section>
    </AgentsFrame>
  )
}
