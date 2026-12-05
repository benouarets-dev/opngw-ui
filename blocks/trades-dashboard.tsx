"use client"

import { CalendarClockIcon, WrenchIcon } from "lucide-react"

import { JobCard } from "@/components/opngw/job-card"
import { PageHeader } from "@/components/opngw/page-header"
import { SiteHeader } from "@/components/opngw/site-header"
import { StatCard } from "@/components/opngw/stat-card"
import {
  formatDay,
  formatTime,
  hours,
  JOB_STATUS_LABELS,
  JOB_STATUSES,
  money,
  tradeColor,
} from "@/components/opngw/trades"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import {
  assignments,
  COMPANY,
  jobById,
  jobs,
  resources,
  TODAY,
  TRADES_NAV,
  weekMinutes,
} from "@/examples/trades"

import { MockLink } from "./mock"

const open = jobs.filter((j) => j.status !== "invoiced")
const unbilled = jobs
  .filter((j) => j.status === "acceptance" || j.status === "in-progress")
  .reduce((sum, j) => sum + (j.actual ?? 0), 0)
const today = assignments
  .filter((a) => a.start.startsWith(TODAY) && a.jobId)
  .filter(
    (a) => resources.find((r) => r.id === a.resourceId)?.kind !== "vehicle"
  )
  .sort((a, b) => a.start.localeCompare(b.start))
const byStatus = JOB_STATUSES.map((s) => ({
  status: s,
  count: jobs.filter((j) => j.status === s).length,
}))
const max = Math.max(...byStatus.map((s) => s.count))
const urgent = jobs.filter(
  (j) => j.priority === "urgent" && j.status !== "invoiced"
)

/**
 * The office dashboard of a craft business (Handwerksbetrieb): open jobs, booked hours this week
 * and work not yet invoiced as stat cards, today's appointments of the team, the jobs by status
 * along the pipeline and the urgent jobs.
 */
export default function TradesDashboardBlock() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <SiteHeader
        brand={
          <>
            <WrenchIcon className="size-5" /> {COMPANY}
          </>
        }
        nav={TRADES_NAV.map((n, i) => ({ ...n, current: i === 0 }))}
        linkAs={MockLink}
      />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
        <PageHeader
          title="Good morning, Jonas"
          description={formatDay(TODAY, "en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        >
          <Button
            variant="outline"
            render={<MockLink href="/trades/dispatch" />}
            nativeButton={false}
          >
            Dispatch board
          </Button>
          <Button
            render={<MockLink href="/trades/jobs/new" />}
            nativeButton={false}
          >
            New job
          </Button>
        </PageHeader>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Open jobs"
            value={open.length}
            hint={`${urgent.length} urgent`}
            points={[14, 16, 15, 18, 17, 19, open.length]}
          />
          <StatCard
            label="Hours this week"
            value={hours(weekMinutes()).replace(" h", "")}
            unit="h"
            hint="Work and travel, booked so far"
            points={[0, 52, 104]}
          />
          <StatCard
            label="Not yet invoiced"
            value={money(unbilled, "de-DE")}
            hint="Jobs in progress and awaiting acceptance"
            tone="warning"
            points={[18, 21, 24, 22, 26, 29, unbilled / 100000]}
          />
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section
            className="rounded-xl border bg-card"
            aria-labelledby="today-heading"
          >
            <h2
              id="today-heading"
              className="flex items-center gap-2 border-b px-4 py-3 text-sm font-medium"
            >
              <CalendarClockIcon
                className="size-4 text-muted-foreground"
                aria-hidden
              />
              Today’s appointments
              <span className="text-muted-foreground tabular-nums">
                {today.length}
              </span>
            </h2>
            <ol className="divide-y">
              {today.map((a) => {
                const person = resources.find((r) => r.id === a.resourceId)!
                const job = jobById(a.jobId!)
                return (
                  <li
                    key={a.id}
                    className="flex items-center gap-3 px-4 py-2.5"
                  >
                    <span className="w-24 shrink-0 text-sm tabular-nums">
                      {formatTime(a.start)}–{formatTime(a.end)}
                    </span>
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ background: tradeColor(job.trade) }}
                      aria-hidden
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">
                        {a.title}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {job.customer.name} · {job.site.street}
                      </div>
                    </div>
                    <UserAvatar
                      name={person.name}
                      email={person.email ?? person.id}
                      className="size-7"
                    />
                    <span className="hidden w-28 truncate text-xs text-muted-foreground sm:block">
                      {person.name}
                    </span>
                  </li>
                )
              })}
            </ol>
          </section>

          <section
            className="rounded-xl border bg-card"
            aria-labelledby="status-heading"
          >
            <h2
              id="status-heading"
              className="border-b px-4 py-3 text-sm font-medium"
            >
              Jobs by status
            </h2>
            <ul className="grid gap-2 p-4">
              {byStatus.map(({ status, count }) => (
                <li
                  key={status}
                  className="grid grid-cols-[7rem_1fr_2rem] items-center gap-2 text-sm"
                >
                  <span className="truncate text-muted-foreground">
                    {JOB_STATUS_LABELS[status]}
                  </span>
                  <span
                    className="h-2 overflow-hidden rounded-full bg-muted"
                    aria-hidden
                  >
                    <span
                      className="block h-full rounded-full"
                      style={{
                        width: `${(count / max) * 100}%`,
                        background: "var(--chart-1)",
                      }}
                    />
                  </span>
                  <span className="text-right tabular-nums">{count}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section aria-labelledby="urgent-heading" className="grid gap-3">
          <h2
            id="urgent-heading"
            className="flex items-center gap-2 text-sm font-medium"
          >
            Urgent jobs
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {urgent.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                resources={resources}
                onOpen={() => {}}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
