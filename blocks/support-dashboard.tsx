"use client"

import { LifeBuoyIcon } from "lucide-react"
import * as React from "react"

import { QueueCounts, TeamPresence } from "@/components/opngw/agent-workspace"
import { SurveyReport } from "@/components/opngw/csat-nps"
import { PageHeader } from "@/components/opngw/page-header"
import { SegmentedControl } from "@/components/opngw/segmented-control"
import { SiteHeader } from "@/components/opngw/site-header"
import {
  AgentLeaderboard,
  ChannelBreakdown,
  SlaComplianceWidget,
  SupportKpis,
  TicketVolumeChart,
} from "@/components/opngw/support-dashboard"
import {
  CHANNEL_SPLIT,
  CSAT_RESPONSES,
  CSAT_TREND,
  LEADERBOARD,
  METRICS,
  PREVIOUS_METRICS,
  QUEUES,
  SPARKLINES,
  TEAM,
  VOLUME,
} from "@/examples/support"

import { MockLink } from "./mock"

/**
 * The support team's dashboard: KPIs against the previous period, ticket volume and backlog,
 * SLA compliance, channels, queues, the team's presence and workload, the agents' leaderboard and
 * the CSAT report.
 */
export default function SupportDashboardBlock() {
  const [period, setPeriod] = React.useState(["14d"])
  return (
    <div className="min-h-svh bg-background">
      <SiteHeader
        brand={
          <>
            <LifeBuoyIcon className="size-5" /> Northwind Support
          </>
        }
        nav={[
          { href: "/tickets", label: "Tickets" },
          { href: "/chat", label: "Live chat" },
          { href: "/reports", label: "Reports", current: true },
        ]}
        linkAs={MockLink}
      />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8">
        <PageHeader
          title="Support overview"
          description="Nov 7 – Nov 20, all channels"
        >
          <SegmentedControl
            aria-label="Period"
            value={period}
            onValueChange={setPeriod}
            segments={[
              { value: "1d", label: "Today" },
              { value: "7d", label: "7 days" },
              { value: "14d", label: "14 days" },
              { value: "30d", label: "30 days" },
            ]}
          />
        </PageHeader>
        <SupportKpis
          metrics={METRICS}
          previous={PREVIOUS_METRICS}
          sparklines={SPARKLINES}
          className="2xl:grid-cols-6"
        />
        <div className="grid gap-4 lg:grid-cols-3">
          <TicketVolumeChart data={VOLUME} className="lg:col-span-2" />
          <SlaComplianceWidget firstResponse={0.95} resolution={0.87} />
        </div>
        <QueueCounts queues={QUEUES} />
        <div className="grid gap-4 lg:grid-cols-3">
          <ChannelBreakdown data={CHANNEL_SPLIT} />
          <AgentLeaderboard agents={LEADERBOARD} className="lg:col-span-2" />
        </div>
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Team</h2>
          <TeamPresence agents={TEAM} />
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Customer satisfaction</h2>
          <SurveyReport
            responses={CSAT_RESPONSES}
            trend={CSAT_TREND}
            sent={140}
            groupKeys={["agent", "channel"]}
          />
        </section>
      </main>
    </div>
  )
}
