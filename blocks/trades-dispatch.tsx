"use client"

import { WrenchIcon } from "lucide-react"

import { DispatchBoard } from "@/components/opngw/dispatch-board"
import { SiteHeader } from "@/components/opngw/site-header"
import {
  absences,
  assignments,
  COMPANY,
  jobs,
  resources,
  TODAY,
  TRADES_NAV,
} from "@/examples/trades"

import { MockLink } from "./mock"

const planned = new Set(assignments.map((a) => a.jobId))
const unplanned = jobs.filter(
  (j) => !planned.has(j.id) && ["visit", "quote", "ordered"].includes(j.status)
)

/**
 * The dispatch board (Plantafel) of a plumbing and electrical company: six people and two vans
 * over the week, jobs and appointments as bars that move and resize by drag or keyboard,
 * unplanned jobs to drag onto a row, conflicts flagged, absences shaded and a capacity bar per
 * row; day, week and two-week zoom.
 */
export default function TradesDispatchBlock() {
  return (
    <div className="flex h-svh flex-col bg-background">
      <SiteHeader
        brand={
          <>
            <WrenchIcon className="size-5" /> {COMPANY}
          </>
        }
        nav={TRADES_NAV.map((n, i) => ({ ...n, current: i === 2 }))}
        linkAs={MockLink}
      />
      <main className="flex min-h-0 w-full flex-1 flex-col gap-4 px-4 py-6 md:px-6">
        <h1 className="text-xl font-semibold">Dispatch board</h1>
        <DispatchBoard
          resources={resources}
          assignments={assignments}
          absences={absences}
          jobs={jobs}
          unplanned={unplanned}
          today={TODAY}
          className="min-h-[36rem] flex-1"
        />
      </main>
    </div>
  )
}
