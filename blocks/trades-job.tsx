"use client"

import {
  CalendarIcon,
  ExternalLinkIcon,
  FileTextIcon,
  WrenchIcon,
} from "lucide-react"
import * as React from "react"

import { CustomerSiteCard } from "@/components/opngw/customer-site-card"
import {
  AssigneeStack,
  BudgetBar,
  JobPipeline,
  JobPriorityIcon,
  JobStatusBadge,
  TradeTag,
} from "@/components/opngw/job-card"
import { MaterialList } from "@/components/opngw/material-list"
import { MeasurementSheet } from "@/components/opngw/measurement-sheet"
import { PageHeader } from "@/components/opngw/page-header"
import { SignaturePad } from "@/components/opngw/signature-pad"
import { SiteDocumentation } from "@/components/opngw/site-documentation"
import { SiteHeader } from "@/components/opngw/site-header"
import { Timesheet, TimeTracker } from "@/components/opngw/time-tracker"
import {
  formatDay,
  formatTime,
  type JobStatus,
  type TradesLineItem,
} from "@/components/opngw/trades"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { WorkReport } from "@/components/opngw/work-report"
import { Button } from "@/components/ui/button"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  assignments,
  COMPANY,
  defects,
  employees,
  findByCode,
  jobs,
  materials,
  photos,
  resources,
  rooms,
  searchArticles,
  timeEntries,
  TRADES_NAV,
  WEEK,
} from "@/examples/trades"

import { MockLink } from "./mock"

const JOB_TABS = [
  ["overview", "Overview"],
  ["appointments", "Appointments"],
  ["times", "Times"],
  ["materials", "Materials"],
  ["measurements", "Measurements"],
  ["docs", "Documentation"],
  ["reports", "Reports"],
] as const

const job = jobs[0]!
const slots = assignments
  .filter((a) => a.jobId === job.id)
  .sort(
    (a, b) =>
      a.start.localeCompare(b.start) || a.resourceId.localeCompare(b.resourceId)
  )
const days = [...new Set(slots.map((a) => a.start.slice(0, 10)))]
const QUOTE_HREF = `/business/quotes/new?job=${job.number}`

/**
 * One job (Auftrag) with everything on it: the status pipeline, overview with customer, site and
 * budget, the appointments, booked times, materials, measurements (Aufmaß), site photos and
 * defects, and work reports with the customer's signature. Materials and measurements hand
 * their positions to the quote builder.
 */
export default function TradesJobBlock() {
  const [status, setStatus] = React.useState<JobStatus>(job.status)
  const [tab, setTab] = React.useState("overview")
  const [handover, setHandover] = React.useState<TradesLineItem[] | null>(null)
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <SiteHeader
        brand={
          <>
            <WrenchIcon className="size-5" /> {COMPANY}
          </>
        }
        nav={TRADES_NAV.map((n, i) => ({ ...n, current: i === 1 }))}
        linkAs={MockLink}
      />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
        <PageHeader
          title={job.title}
          badge={<JobStatusBadge status={status} />}
          description={
            <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-mono">{job.number}</span>
              <span>{job.customer.name}</span>
              <TradeTag trade={job.trade} />
              <JobPriorityIcon priority={job.priority} showLabel />
            </span>
          }
        >
          <Button
            variant="outline"
            render={<MockLink href={QUOTE_HREF} />}
            nativeButton={false}
          >
            <FileTextIcon /> Create quote <ExternalLinkIcon />
          </Button>
        </PageHeader>
        <JobPipeline status={status} onChange={setStatus} />
        {handover && (
          <div
            role="status"
            className="flex flex-wrap items-center gap-3 rounded-xl border border-info/30 bg-info/5 px-4 py-3 text-sm"
          >
            {handover.length} positions are ready for the quote builder.
            <Button
              size="sm"
              className="ml-auto"
              render={<MockLink href={QUOTE_HREF} />}
              nativeButton={false}
            >
              Open quote builder <ExternalLinkIcon />
            </Button>
          </div>
        )}

        {/* Seven tabs: a select on phones, the tab strip from sm. */}
        <UnderlineTabs
          value={tab}
          onValueChange={(v) => setTab(String(v))}
          className="gap-4"
        >
          <NativeSelect
            aria-label="Section"
            value={tab}
            onChange={(e) => setTab(e.currentTarget.value)}
            className="w-full sm:hidden"
          >
            {JOB_TABS.map(([value, label]) => (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <UnderlineTabsList className="hidden sm:flex">
            {JOB_TABS.map(([value, label]) => (
              <UnderlineTabsTrigger key={value} value={value}>
                {label}
              </UnderlineTabsTrigger>
            ))}
          </UnderlineTabsList>

          <UnderlineTabsContent
            value="overview"
            className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]"
          >
            <section
              className="grid h-fit grid-cols-1 gap-4 rounded-xl border bg-card p-4"
              aria-label="Job"
            >
              <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-xs text-muted-foreground">Start</dt>
                  <dd>{formatDay(job.start!, "en-GB")}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Due</dt>
                  <dd>{formatDay(job.due!, "en-GB")}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Hours</dt>
                  <dd className="tabular-nums">
                    {job.hoursActual} of {job.hoursPlanned} h
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Team</dt>
                  <dd>
                    <AssigneeStack ids={job.assignees} resources={resources} />
                  </dd>
                </div>
              </dl>
              <BudgetBar budget={job.budget!} actual={job.actual!} />
              <p className="text-sm text-muted-foreground">
                Complete renovation of the bathroom on the 2nd floor: new supply
                lines, concealed cistern and wall-hung WC, walk-in shower with
                drain, tiling up to 2.10 m.
              </p>
            </section>
            <CustomerSiteCard
              customer={job.customer}
              site={job.site}
              access={{
                keyBox: "With the neighbour, flat 2.1",
                parking: "Residents’ parking, permit on the dashboard",
              }}
              jobs={jobs.filter((j) => j.customer.id === job.customer.id)}
            />
          </UnderlineTabsContent>

          <UnderlineTabsContent value="appointments">
            <ol className="grid grid-cols-1 gap-4">
              {days.map((d) => (
                <li key={d} className="rounded-xl border bg-card">
                  <h3 className="flex items-center gap-2 border-b px-4 py-2 text-sm font-medium">
                    <CalendarIcon
                      className="size-4 text-muted-foreground"
                      aria-hidden
                    />
                    {formatDay(d, "en-GB", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })}
                  </h3>
                  <ul className="divide-y">
                    {slots
                      .filter((a) => a.start.startsWith(d))
                      .map((a) => (
                        <li
                          key={a.id}
                          className="flex items-center gap-3 px-4 py-2 text-sm"
                        >
                          <span className="w-24 tabular-nums">
                            {formatTime(a.start)}–{formatTime(a.end)}
                          </span>
                          <span>
                            {resources.find((r) => r.id === a.resourceId)?.name}
                          </span>
                        </li>
                      ))}
                  </ul>
                </li>
              ))}
            </ol>
          </UnderlineTabsContent>

          <UnderlineTabsContent
            value="times"
            className="grid grid-cols-1 gap-6 lg:grid-cols-[24rem_minmax(0,1fr)]"
          >
            <TimeTracker
              employee={employees[0]!}
              jobs={[job]}
              entries={[]}
              defaultJobId={job.id}
            />
            <Timesheet
              employees={employees.filter((e) => job.assignees.includes(e.id))}
              entries={timeEntries.filter(
                (e) => e.jobId === job.id || e.activity !== "work"
              )}
              jobs={jobs}
              defaultStart={WEEK}
              onExport={() => {}}
            />
          </UnderlineTabsContent>

          <UnderlineTabsContent value="materials">
            <MaterialList
              materials={materials}
              onSearch={searchArticles}
              onLookupCode={findByCode}
              onExport={setHandover}
            />
          </UnderlineTabsContent>

          <UnderlineTabsContent value="measurements">
            <MeasurementSheet rooms={rooms} onExport={setHandover} />
          </UnderlineTabsContent>

          <UnderlineTabsContent value="docs">
            <SiteDocumentation
              photos={photos}
              defects={defects}
              author="Jonas Kraus"
            />
          </UnderlineTabsContent>

          <UnderlineTabsContent value="reports">
            <WorkReport
              job={job}
              people={employees}
              defaultValue={{ date: "2026-12-08" }}
              signature={({ name, onSign, onCancel }) => (
                <SignaturePad
                  name={name}
                  modes={["draw", "type"]}
                  onAdopt={(image) => onSign(image.dataUrl)}
                  onCancel={onCancel}
                />
              )}
              className="max-w-3xl"
            />
          </UnderlineTabsContent>
        </UnderlineTabs>
      </main>
    </div>
  )
}
