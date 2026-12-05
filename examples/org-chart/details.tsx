"use client"

import * as React from "react"

import {
  AgentAvatar,
  AgentStatusBadge,
  formatCost,
} from "@/components/opngw/agent-avatar"
import { OrgChart } from "@/components/opngw/org-chart"
import { PEOPLE, who } from "@/examples/agents"

/**
 * Selecting a person (click, Space or Enter) shows their details beside the chart; marketing
 * and finance start folded.
 */
export default function OrgChartDetails() {
  const [id, setId] = React.useState("rivet")
  const person = who(id)
  const manager = person.reportsTo ? who(person.reportsTo) : undefined
  return (
    <div className="@container w-full">
      <div className="grid gap-4 @4xl:grid-cols-[1fr_16rem]">
        <OrgChart
          people={PEOPLE}
          selected={id}
          onSelect={setId}
          defaultCollapsed={["beacon", "ledger"]}
          height="28rem"
        />
        <aside
          aria-live="polite"
          className="flex flex-col gap-3 self-start rounded-xl border bg-card p-4 text-sm"
        >
          <div className="flex items-center gap-3">
            <AgentAvatar agent={person} size="lg" />
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-semibold">{person.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {person.role}
              </span>
            </div>
          </div>
          {person.kind !== "human" && (
            <AgentStatusBadge status={person.status} className="self-start" />
          )}
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-xs">
            {manager && (
              <>
                <dt className="text-muted-foreground">Reports to</dt>
                <dd className="truncate">{manager.name}</dd>
              </>
            )}
            {person.model && (
              <>
                <dt className="text-muted-foreground">Model</dt>
                <dd className="font-mono">{person.model}</dd>
              </>
            )}
            {person.spend !== undefined && (
              <>
                <dt className="text-muted-foreground">Spend</dt>
                <dd className="tabular-nums">
                  {formatCost(person.spend)}
                  {person.budget !== undefined &&
                    ` of ${formatCost(person.budget)}`}
                </dd>
              </>
            )}
            {person.currentTask && (
              <>
                <dt className="text-muted-foreground">Working on</dt>
                <dd>{person.currentTask.title}</dd>
              </>
            )}
          </dl>
          {person.error && (
            <p className="text-xs text-destructive">{person.error}</p>
          )}
        </aside>
      </div>
    </div>
  )
}
