"use client"

import {
  CameraIcon,
  ClipboardSignatureIcon,
  ClockIcon,
  ListTodoIcon,
  NavigationIcon,
  PhoneIcon,
  PlayIcon,
} from "lucide-react"
import * as React from "react"

import { JobStatusBadge } from "@/components/opngw/job-card"
import { SignaturePad } from "@/components/opngw/signature-pad"
import { SiteDocumentation } from "@/components/opngw/site-documentation"
import { type TimeEntry, TimeTracker } from "@/components/opngw/time-tracker"
import {
  formatAddress,
  formatDay,
  formatTime,
  tradeColor,
} from "@/components/opngw/trades"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { WorkReport } from "@/components/opngw/work-report"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  assignments,
  COMPANY,
  defects,
  employees,
  jobById,
  photos,
  TODAY,
} from "@/examples/trades"

const me = employees[0]!
const slots = assignments
  .filter((a) => a.resourceId === me.id && a.start.startsWith(TODAY) && a.jobId)
  .sort((a, b) => a.start.localeCompare(b.start))
const todaysJobs = [...new Set(slots.map((a) => a.jobId!))].map(jobById)

type Tab = "today" | "time" | "photos" | "report"

const TABS: [Tab, string, React.ElementType][] = [
  ["today", "Today", ListTodoIcon],
  ["time", "Time", ClockIcon],
  ["photos", "Photos", CameraIcon],
  ["report", "Report", ClipboardSignatureIcon],
]

/**
 * The installer's phone view (Monteur-App): today's jobs with directions and a call button,
 * clock in on a job with a running timer, site photos taken with the camera, and the work report
 * signed by the customer on the phone. Works at phone width; the tab bar sits at the thumb.
 */
export default function TradesMobileBlock() {
  const [tab, setTab] = React.useState<Tab>("today")
  const [jobId, setJobId] = React.useState(todaysJobs[0]!.id)
  const [entries, setEntries] = React.useState<TimeEntry[]>([])
  const job = jobById(jobId)
  const running = entries.find((e) => !e.end)

  return (
    <div className="flex min-h-svh justify-center bg-muted/40">
      <div className="flex h-svh w-full max-w-md flex-col bg-background shadow-xl">
        <header className="flex items-center gap-3 border-b px-4 py-3">
          <UserAvatar name={me.name} email={me.email!} />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold">
              {formatDay(TODAY, "en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </div>
            <div className="truncate text-xs text-muted-foreground">
              {me.name} · {COMPANY}
            </div>
          </div>
          {running && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
              <span
                className="size-1.5 animate-pulse rounded-full bg-success"
                aria-hidden
              />
              Clocked in
            </span>
          )}
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto p-4">
          {tab === "today" && (
            <section aria-label="Today’s jobs" className="grid gap-3">
              <h1 className="text-lg font-semibold">Today’s jobs</h1>
              {slots.map((slot) => {
                const j = jobById(slot.jobId!)
                const selected = j.id === jobId
                return (
                  <article
                    key={slot.id}
                    className={cn(
                      "grid gap-3 rounded-xl border bg-card p-4",
                      selected && "border-primary/50 ring-2 ring-primary/20"
                    )}
                  >
                    <div className="flex items-center gap-2 text-sm">
                      <span
                        aria-hidden
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ background: tradeColor(j.trade) }}
                      />
                      <span className="font-semibold tabular-nums">
                        {formatTime(slot.start)}–{formatTime(slot.end)}
                      </span>
                      <JobStatusBadge status={j.status} className="ml-auto" />
                    </div>
                    <div>
                      <h2 className="font-medium">{slot.title}</h2>
                      <p className="text-sm text-muted-foreground">
                        {j.customer.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {formatAddress(j.site)}
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <Button
                        variant="outline"
                        size="lg"
                        render={
                          <a
                            href={`https://www.openstreetmap.org/directions?route=%3B${encodeURIComponent(formatAddress(j.site))}`}
                            target="_blank"
                            rel="noreferrer"
                          />
                        }
                        nativeButton={false}
                      >
                        <NavigationIcon /> Navigate
                      </Button>
                      <Button
                        variant="outline"
                        size="lg"
                        render={
                          <a
                            href={`tel:${(j.customer.phone ?? "").replace(/\s/g, "")}`}
                          />
                        }
                        nativeButton={false}
                      >
                        <PhoneIcon /> Call
                      </Button>
                      <Button
                        size="lg"
                        onClick={() => {
                          setJobId(j.id)
                          setTab("time")
                        }}
                      >
                        <PlayIcon /> Start
                      </Button>
                    </div>
                  </article>
                )
              })}
            </section>
          )}
          {tab === "time" && (
            <TimeTracker
              employee={me}
              jobs={todaysJobs}
              entries={entries}
              onEntriesChange={setEntries}
              defaultJobId={jobId}
              key={jobId}
              className="border-0 p-0"
            />
          )}
          {tab === "photos" && (
            <SiteDocumentation
              photos={photos}
              defects={defects}
              author={me.name}
              captureLocation
            />
          )}
          {tab === "report" && (
            <WorkReport
              key={jobId}
              job={job}
              people={employees}
              defaultValue={{
                date: TODAY,
                workers: [{ resourceId: me.id, hours: 0 }],
              }}
              signature={({ name, onSign, onCancel }) => (
                <SignaturePad
                  name={name}
                  modes={["draw", "type"]}
                  onAdopt={(image) => onSign(image.dataUrl)}
                  onCancel={onCancel}
                />
              )}
              className="border-0 p-0"
            />
          )}
        </main>

        <nav
          aria-label="Sections"
          className="grid grid-cols-4 border-t bg-background pb-[env(safe-area-inset-bottom)]"
        >
          {TABS.map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              aria-current={tab === id ? "page" : undefined}
              onClick={() => setTab(id)}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[11px] outline-none focus-visible:bg-muted",
                tab === id
                  ? "font-medium text-primary"
                  : "text-muted-foreground"
              )}
            >
              <Icon className="size-5" aria-hidden />
              {label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}
