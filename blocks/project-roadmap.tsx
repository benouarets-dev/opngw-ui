"use client"

import { KanbanSquareIcon } from "lucide-react"

import { BurndownChart } from "@/components/opngw/burndown-chart"
import { MetricCell } from "@/components/opngw/metric-cell"
import { MetricStrip } from "@/components/opngw/metric-strip"
import { PageHeader } from "@/components/opngw/page-header"
import { RoadmapTimeline } from "@/components/opngw/roadmap-timeline"
import { SiteHeader } from "@/components/opngw/site-header"
import { burndown, roadmap } from "@/examples/projects"

import { MockLink } from "./mock"

const NAV = [
  { href: "/roadmap", label: "Roadmap", current: true },
  { href: "/backlog", label: "Backlog" },
  { href: "/board", label: "Board" },
]

/**
 * A project's roadmap: the epics over the next months with their progress and today's line,
 * the sprint's key figures and its burndown.
 */
export default function ProjectRoadmapBlock() {
  return (
    <div className="min-h-svh bg-background">
      <SiteHeader
        brand={
          <>
            <KanbanSquareIcon className="size-5" /> Web shop
          </>
        }
        nav={NAV}
        linkAs={MockLink}
      />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
        <PageHeader
          title="Roadmap"
          description="Epics of the web shop, Q4 2026 to Q1 2027."
        />
        <RoadmapTimeline
          items={roadmap}
          from="2026-10-01"
          to="2027-03-31"
          today="2026-12-05"
          linkAs={MockLink}
        />
        <MetricStrip title="WEB Sprint 14" period="Dec 2 – Dec 13">
          <MetricCell label="Committed" value="29 pts" />
          <MetricCell label="Added" value="3 pts" tone="warning" />
          <MetricCell label="Done" value="8 pts" />
          <MetricCell label="Velocity (3 sprints)" value="27 pts" />
        </MetricStrip>
        <BurndownChart
          title="Burndown"
          description="Story points remaining"
          data={burndown}
          today="Dec 6"
        />
      </main>
    </div>
  )
}
