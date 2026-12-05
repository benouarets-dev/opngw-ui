"use client"

import { PlusIcon } from "lucide-react"
import * as React from "react"

import { AgentCard } from "@/components/opngw/agent-card"
import { OrgChart } from "@/components/opngw/org-chart"
import { PageHeader } from "@/components/opngw/page-header"
import { Button } from "@/components/ui/button"
import { AgentsFrame, NOW, PEOPLE } from "@/examples/agents"

import { MockLink } from "./mock"

/**
 * The org chart: founder, operator and the twelve agents in their reporting lines. Pan, zoom,
 * fold teams and move with the arrow keys; the selected person's card sits beside the chart
 * (below it on narrow screens).
 */
export default function AgentsOrgBlock() {
  const [selected, setSelected] = React.useState("forge")
  const person = PEOPLE.find((p) => p.id === selected)
  return (
    <AgentsFrame current="Org chart">
      <PageHeader
        title="Org chart"
        description="Who reports to whom. Agents escalate to their manager; humans have the last word."
        actions={
          <Button>
            <PlusIcon />
            Hire agent
          </Button>
        }
      />
      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <OrgChart
          people={PEOPLE}
          selected={selected}
          onSelect={setSelected}
          linkAs={MockLink}
          className="min-w-0"
        />
        {person && (
          <AgentCard
            agent={person}
            now={NOW}
            linkAs={MockLink}
            className="self-start"
          />
        )}
      </div>
    </AgentsFrame>
  )
}
