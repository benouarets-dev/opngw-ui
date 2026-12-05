"use client"

import {
  CarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CoffeeIcon,
  DownloadIcon,
  HammerIcon,
  PlayIcon,
  PlusIcon,
  SendIcon,
  SquareIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  addDays,
  clock,
  fill,
  formatDay,
  formatTime,
  hours,
  type Job,
  type Resource,
  startOfWeek,
  toMinutes,
  uid,
  usePropState,
  useNowSeconds,
  wallNow,
} from "@/components/opngw/trades"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

export { useNowSeconds } from "@/components/opngw/trades"
export type { Job, Resource } from "@/components/opngw/trades"

/** Work (Arbeit), travel (Fahrt) or break (Pause). */
export type TimeActivity = "work" | "travel" | "break"

/** A booked span of an employee; a running one has no `end`. Wall clock times. */
export interface TimeEntry {
  id: string
  employeeId: string
  jobId?: string
  activity: TimeActivity
  start: string
  end?: string
  note?: string
}

/** The approval of a timesheet period. */
export type TimesheetApproval = "open" | "submitted" | "approved" | "rejected"

const ACTIVITY_ICONS: Record<TimeActivity, React.ElementType> = {
  work: HammerIcon,
  travel: CarIcon,
  break: CoffeeIcon,
}

const ACTIVITY_COLORS: Record<TimeActivity, string> = {
  work: "var(--chart-1)",
  travel: "var(--chart-2)",
  break: "var(--chart-4)",
}

/** Minutes of an entry; a running one counts up to `now`. */
export function entryMinutes(entry: TimeEntry, now?: string): number {
  const end = entry.end ?? now
  if (!end) return 0
  return Math.max(0, toMinutes(end) - toMinutes(entry.start.slice(0, 16)))
}

/** Work, travel and break minutes of entries; `paid` is work plus travel. */
export function sumEntries(entries: TimeEntry[], now?: string) {
  const totals = { work: 0, travel: 0, break: 0, paid: 0 }
  for (const e of entries) totals[e.activity] += entryMinutes(e, now)
  totals.paid = totals.work + totals.travel
  return totals
}

/* ------------------------------------------------------------------------------------------------
 * Time tracker
 * ---------------------------------------------------------------------------------------------- */

/** The texts of the time tracker. */
export interface TimeTrackerLabels {
  label: string
  activity: Record<TimeActivity, string>
  activityField: string
  job: string
  noJob: string
  clockIn: string
  clockOut: string
  takeBreak: string
  endBreak: string
  /** `{activity}` */
  switchTo: string
  running: string
  stopped: string
  /** `{time}` */
  since: string
  today: string
  total: string
  manual: string
  add: string
  date: string
  from: string
  to: string
  note: string
  remove: string
  empty: string
  invalid: string
}

export const TIME_TRACKER_LABELS: TimeTrackerLabels = {
  label: "Time tracking",
  activity: { work: "Work", travel: "Travel", break: "Break" },
  activityField: "Activity",
  job: "Job",
  noJob: "No job",
  clockIn: "Clock in",
  clockOut: "Clock out",
  takeBreak: "Break",
  endBreak: "End break",
  switchTo: "Switch to {activity}",
  running: "Clocked in",
  stopped: "Clocked out",
  since: "since {time}",
  today: "Today",
  total: "Total",
  manual: "Add time manually",
  add: "Add",
  date: "Day",
  from: "From",
  to: "To",
  note: "Note",
  remove: "Remove",
  empty: "No times booked yet.",
  invalid: "The end must be after the start.",
}

// A stable default: a fresh [] on every render would reset the entries state in a loop.
const NO_ENTRIES: TimeEntry[] = []

/**
 * Clock in and out on a job with a running timer (a ticking `useSyncExternalStore` clock, no
 * effects), switch between work, travel and break, and add or remove entries by hand. Shows the
 * day's entries with totals per activity. Times are wall clock times in `timeZone`; every change
 * goes out through `onEntriesChange`.
 */
export function TimeTracker({
  employee,
  jobs = [],
  entries: entriesProp = NO_ENTRIES,
  onEntriesChange,
  day,
  timeZone = "Europe/Berlin",
  defaultJobId,
  locale = "de-DE",
  labels: custom,
  className,
}: {
  employee: Resource
  /** The jobs to book on. */
  jobs?: Job[]
  /** The employee's entries; others are ignored. */
  entries?: TimeEntry[]
  onEntriesChange?: (
    entries: TimeEntry[],
    change: { added?: TimeEntry; updated?: TimeEntry; removed?: TimeEntry }
  ) => void
  /** The day listed (`YYYY-MM-DD`); by default the day of the running entry or of the clock. */
  day?: string
  timeZone?: string
  defaultJobId?: string
  locale?: string
  labels?: Partial<TimeTrackerLabels>
  className?: string
}) {
  const labels = {
    ...TIME_TRACKER_LABELS,
    ...custom,
    activity: { ...TIME_TRACKER_LABELS.activity, ...custom?.activity },
  }
  const [entries, setEntries] = usePropState(entriesProp)
  const mine = entries.filter((e) => e.employeeId === employee.id)
  const running = mine.find((e) => !e.end)
  const seconds = useNowSeconds(!!running)
  const now = seconds === null ? undefined : wallNow(timeZone, seconds * 1000)
  const [jobId, setJobId] = React.useState(defaultJobId ?? jobs[0]?.id ?? "")
  const [activity, setActivity] = React.useState<TimeActivity>("work")
  const [manualOpen, setManualOpen] = React.useState(false)
  const [error, setError] = React.useState("")
  const formId = React.useId()

  const shownDay = day ?? running?.start.slice(0, 10) ?? now?.slice(0, 10)
  const dayEntries = mine
    .filter((e) => e.start.slice(0, 10) === shownDay)
    .sort((a, b) => a.start.localeCompare(b.start))
  const totals = sumEntries(dayEntries, now)
  const jobName = (id?: string) =>
    id ? (jobs.find((j) => j.id === id)?.title ?? id) : labels.noJob

  function update(
    next: TimeEntry[],
    change: Parameters<NonNullable<typeof onEntriesChange>>[1]
  ) {
    setEntries(next)
    onEntriesChange?.(next, change)
  }

  function start(kind: TimeActivity, job = jobId) {
    const at = wallNow(timeZone)
    let next = entries
    if (running) {
      const closed = { ...running, end: at }
      next = next.map((e) => (e.id === running.id ? closed : e))
    }
    const added: TimeEntry = {
      id: uid("time"),
      employeeId: employee.id,
      jobId: job || undefined,
      activity: kind,
      start: at,
    }
    update([...next, added], { added })
  }

  function stop() {
    if (!running) return
    const updated = { ...running, end: wallNow(timeZone) }
    update(
      entries.map((e) => (e.id === running.id ? updated : e)),
      { updated }
    )
  }

  const elapsed =
    running && now
      ? (toMinutes(now) - toMinutes(running.start.slice(0, 16))) * 60 +
        Number(now.slice(17, 19)) -
        Number(running.start.slice(17, 19) || 0)
      : null
  const RunningIcon = running ? ACTIVITY_ICONS[running.activity] : PlayIcon

  return (
    <section
      aria-label={labels.label}
      className={cn(
        "flex flex-col gap-4 rounded-xl border bg-card p-4",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <UserAvatar
          name={employee.name}
          email={employee.email ?? employee.id}
        />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">{employee.name}</div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className={cn(
                "size-2 rounded-full",
                running ? "animate-pulse bg-success" : "bg-muted-foreground/50"
              )}
              aria-hidden
            />
            {running ? labels.running : labels.stopped}
          </div>
        </div>
      </div>

      <div
        className={cn(
          "flex flex-col items-center gap-1 rounded-xl border p-4 text-center",
          running && "border-success/40 bg-success/5"
        )}
      >
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <RunningIcon className="size-3.5" aria-hidden />
          {running
            ? `${labels.activity[running.activity]} · ${jobName(running.jobId)}`
            : labels.stopped}
        </div>
        <div
          className="font-mono text-4xl font-semibold tabular-nums"
          role="timer"
          aria-live="off"
          aria-label={
            running
              ? `${labels.running} ${fill(labels.since, { time: formatTime(running.start) })}`
              : labels.stopped
          }
        >
          {running ? (elapsed === null ? "–:––:––" : clock(elapsed)) : clock(0)}
        </div>
        {running && (
          <div className="text-xs text-muted-foreground">
            {fill(labels.since, { time: formatTime(running.start) })}
          </div>
        )}
      </div>

      {!running ? (
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
          <div className="grid gap-1.5">
            <Label htmlFor={`${formId}-job`}>{labels.job}</Label>
            <NativeSelect
              id={`${formId}-job`}
              className="w-full"
              value={jobId}
              onChange={(e) => setJobId(e.target.value)}
            >
              <NativeSelectOption value="">{labels.noJob}</NativeSelectOption>
              {jobs.map((j) => (
                <NativeSelectOption key={j.id} value={j.id}>
                  {j.number} · {j.title}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor={`${formId}-act`}>{labels.activityField}</Label>
            <NativeSelect
              id={`${formId}-act`}
              value={activity}
              onChange={(e) => setActivity(e.target.value as TimeActivity)}
            >
              <NativeSelectOption value="work">
                {labels.activity.work}
              </NativeSelectOption>
              <NativeSelectOption value="travel">
                {labels.activity.travel}
              </NativeSelectOption>
            </NativeSelect>
          </div>
          <Button
            size="lg"
            onClick={() => start(activity)}
            className="bg-success text-white hover:bg-success/90"
          >
            <PlayIcon /> {labels.clockIn}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {running.activity === "break" ? (
            <Button
              variant="outline"
              size="lg"
              onClick={() => start("work", running.jobId ?? jobId)}
            >
              <HammerIcon /> {labels.endBreak}
            </Button>
          ) : (
            <Button
              variant="outline"
              size="lg"
              onClick={() => start("break", running.jobId)}
            >
              <CoffeeIcon /> {labels.takeBreak}
            </Button>
          )}
          {running.activity !== "break" && (
            <Button
              variant="outline"
              size="lg"
              onClick={() =>
                start(
                  running.activity === "work" ? "travel" : "work",
                  running.jobId
                )
              }
            >
              {running.activity === "work" ? <CarIcon /> : <HammerIcon />}
              {fill(labels.switchTo, {
                activity:
                  labels.activity[
                    running.activity === "work" ? "travel" : "work"
                  ],
              })}
            </Button>
          )}
          <Button
            variant="destructive"
            size="lg"
            onClick={stop}
            className="col-span-2 sm:col-span-1"
          >
            <SquareIcon /> {labels.clockOut}
          </Button>
        </div>
      )}

      <div className="grid gap-2">
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-medium">
            {shownDay
              ? formatDay(shownDay, locale, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })
              : labels.today}
          </h3>
          <span className="text-xs text-muted-foreground tabular-nums">
            {labels.total} {hours(totals.paid)}
          </span>
        </div>
        <ActivityBar totals={totals} labels={labels} />
        <ul className="divide-y rounded-lg border text-sm">
          {dayEntries.map((e) => {
            const Icon = ACTIVITY_ICONS[e.activity]
            return (
              <li key={e.id} className="flex items-center gap-2 px-3 py-2">
                <Icon
                  className="size-4 shrink-0"
                  style={{ color: ACTIVITY_COLORS[e.activity] }}
                  aria-hidden
                />
                <span className="w-24 shrink-0 tabular-nums">
                  {formatTime(e.start)}–{e.end ? formatTime(e.end) : "…"}
                </span>
                <span className="min-w-0 flex-1 truncate">
                  <span className="sr-only">
                    {labels.activity[e.activity]}:{" "}
                  </span>
                  {e.activity === "break"
                    ? labels.activity.break
                    : jobName(e.jobId)}
                  {e.note && (
                    <span className="text-muted-foreground"> · {e.note}</span>
                  )}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {hours(entryMinutes(e, now))}
                </span>
                {e.end && (
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`${labels.remove} ${formatTime(e.start)}`}
                    onClick={() =>
                      update(
                        entries.filter((x) => x.id !== e.id),
                        { removed: e }
                      )
                    }
                  >
                    <Trash2Icon />
                  </Button>
                )}
              </li>
            )
          })}
          {!dayEntries.length && (
            <li className="px-3 py-6 text-center text-xs text-muted-foreground">
              {labels.empty}
            </li>
          )}
        </ul>
      </div>

      <div>
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={manualOpen}
          onClick={() => setManualOpen(!manualOpen)}
        >
          <PlusIcon /> {labels.manual}
        </Button>
        {manualOpen && (
          <form
            className="mt-2 grid gap-3 rounded-lg border p-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              const date = String(data.get("date"))
              const from = `${date}T${data.get("from")}`
              const to = `${date}T${data.get("to")}`
              if (!date || to <= from) {
                setError(labels.invalid)
                return
              }
              setError("")
              const added: TimeEntry = {
                id: uid("time"),
                employeeId: employee.id,
                jobId: String(data.get("job")) || undefined,
                activity: data.get("activity") as TimeActivity,
                start: from,
                end: to,
                note: String(data.get("note") || "") || undefined,
              }
              update([...entries, added], { added })
              e.currentTarget.reset()
              setManualOpen(false)
            }}
          >
            <div className="grid gap-1.5">
              <Label htmlFor={`${formId}-mjob`}>{labels.job}</Label>
              <NativeSelect
                id={`${formId}-mjob`}
                name="job"
                className="w-full"
                defaultValue={jobId}
              >
                <NativeSelectOption value="">{labels.noJob}</NativeSelectOption>
                {jobs.map((j) => (
                  <NativeSelectOption key={j.id} value={j.id}>
                    {j.number} · {j.title}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${formId}-mact`}>{labels.activityField}</Label>
              <NativeSelect
                id={`${formId}-mact`}
                name="activity"
                className="w-full"
                defaultValue="work"
              >
                {(["work", "travel", "break"] as const).map((a) => (
                  <NativeSelectOption key={a} value={a}>
                    {labels.activity[a]}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:col-span-2">
              <div className="grid gap-1.5">
                <Label htmlFor={`${formId}-date`}>{labels.date}</Label>
                <Input
                  id={`${formId}-date`}
                  name="date"
                  type="date"
                  required
                  defaultValue={shownDay}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor={`${formId}-from`}>{labels.from}</Label>
                <Input
                  id={`${formId}-from`}
                  name="from"
                  type="time"
                  required
                  step={300}
                  defaultValue="07:00"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor={`${formId}-to`}>{labels.to}</Label>
                <Input
                  id={`${formId}-to`}
                  name="to"
                  type="time"
                  required
                  step={300}
                  defaultValue="12:00"
                />
              </div>
            </div>
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor={`${formId}-note`}>{labels.note}</Label>
              <Input id={`${formId}-note`} name="note" />
            </div>
            {error && (
              <p
                role="alert"
                className="text-xs text-destructive sm:col-span-2"
              >
                {error}
              </p>
            )}
            <div className="sm:col-span-2">
              <Button type="submit" size="sm">
                <PlusIcon /> {labels.add}
              </Button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}

function ActivityBar({
  totals,
  labels,
}: {
  totals: ReturnType<typeof sumEntries>
  labels: TimeTrackerLabels
}) {
  const all = totals.work + totals.travel + totals.break
  if (!all) return null
  return (
    <div className="grid gap-1.5">
      <div
        className="flex h-2 overflow-hidden rounded-full bg-muted"
        aria-hidden
      >
        {(["work", "travel", "break"] as const).map((a) => (
          <div
            key={a}
            style={{
              width: `${(totals[a] / all) * 100}%`,
              background: ACTIVITY_COLORS[a],
            }}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {(["work", "travel", "break"] as const).map((a) => (
          <li key={a} className="flex items-center gap-1.5">
            <span
              className="size-2 rounded-full"
              style={{ background: ACTIVITY_COLORS[a] }}
              aria-hidden
            />
            {labels.activity[a]}{" "}
            <span className="text-foreground tabular-nums">
              {hours(totals[a])}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------
 * Timesheet
 * ---------------------------------------------------------------------------------------------- */

/** One day of a timesheet, in minutes. */
export interface TimesheetRow {
  day: string
  work: number
  travel: number
  break: number
  paid: number
  target: number
  overtime: number
}

/** The texts of the timesheet. */
export interface TimesheetLabels {
  label: string
  employee: string
  day: string
  week: string
  previous: string
  next: string
  date: string
  activity: Record<TimeActivity, string>
  paid: string
  target: string
  overtime: string
  total: string
  approval: Record<TimesheetApproval, string>
  submit: string
  approve: string
  reject: string
  export: string
  job: string
  times: string
  empty: string
}

export const TIMESHEET_LABELS: TimesheetLabels = {
  label: "Timesheet",
  employee: "Employee",
  day: "Day",
  week: "Week",
  previous: "Previous",
  next: "Next",
  date: "Date",
  activity: { work: "Work", travel: "Travel", break: "Break" },
  paid: "Paid",
  target: "Target",
  overtime: "Overtime",
  total: "Total",
  approval: {
    open: "Open",
    submitted: "Submitted",
    approved: "Approved",
    rejected: "Rejected",
  },
  submit: "Submit",
  approve: "Approve",
  reject: "Reject",
  export: "Export",
  job: "Job",
  times: "Time",
  empty: "No times booked.",
}

const APPROVAL_TONES: Record<TimesheetApproval, string> = {
  open: "bg-muted text-muted-foreground",
  submitted: "bg-info/10 text-info",
  approved: "bg-success/10 text-success",
  rejected: "bg-destructive/10 text-destructive",
}

/** Rows of a period: per day the minutes per activity, the paid time, the target and the overtime. */
export function timesheetRows(
  entries: TimeEntry[],
  days: string[],
  hoursPerDay = 8,
  workdays = 5
): TimesheetRow[] {
  return days.map((day) => {
    const t = sumEntries(
      entries.filter((e) => e.end && e.start.slice(0, 10) === day)
    )
    const dow = (new Date(`${day}T00:00Z`).getUTCDay() + 6) % 7
    const target = dow < workdays ? hoursPerDay * 60 : 0
    return { day, ...t, target, overtime: t.paid - target }
  })
}

/**
 * A day or week timesheet (Stundenzettel) per employee: work, travel and break per day, the paid
 * time against the daily target and the overtime, with totals. The period has an approval state
 * (open, submitted, approved, rejected) with Submit, Approve and Reject, and an Export that hands
 * the rows and entries to `onExport`.
 */
export function Timesheet({
  employees,
  entries,
  jobs = [],
  employeeId: employeeProp,
  defaultEmployeeId,
  onEmployeeChange,
  start: startProp,
  defaultStart,
  onStartChange,
  mode: modeProp,
  defaultMode = "week",
  onModeChange,
  approvals = {},
  onApprovalChange,
  canApprove = true,
  onExport,
  locale = "de-DE",
  labels: custom,
  className,
}: {
  employees: Resource[]
  entries: TimeEntry[]
  jobs?: Job[]
  employeeId?: string
  defaultEmployeeId?: string
  onEmployeeChange?: (id: string) => void
  /** A day of the period (`YYYY-MM-DD`); week mode uses its Monday. */
  start?: string
  defaultStart: string
  onStartChange?: (start: string) => void
  mode?: "day" | "week"
  defaultMode?: "day" | "week"
  onModeChange?: (mode: "day" | "week") => void
  /** Approval per `${employeeId}:${periodStart}`. */
  approvals?: Record<string, TimesheetApproval>
  onApprovalChange?: (
    employeeId: string,
    periodStart: string,
    approval: TimesheetApproval
  ) => void
  /** Shows Approve and Reject (a manager); otherwise only Submit. */
  canApprove?: boolean
  onExport?: (data: {
    employee: Resource
    from: string
    to: string
    rows: TimesheetRow[]
    entries: TimeEntry[]
  }) => void
  locale?: string
  labels?: Partial<TimesheetLabels>
  className?: string
}) {
  const labels = {
    ...TIMESHEET_LABELS,
    ...custom,
    activity: { ...TIMESHEET_LABELS.activity, ...custom?.activity },
    approval: { ...TIMESHEET_LABELS.approval, ...custom?.approval },
  }
  const [employeeState, setEmployeeState] = React.useState(
    defaultEmployeeId ?? employees[0]?.id ?? ""
  )
  const employeeId = employeeProp ?? employeeState
  const employee = employees.find((e) => e.id === employeeId) ?? employees[0]!
  const [startState, setStartState] = React.useState(defaultStart)
  const rawStart = startProp ?? startState
  const [modeState, setModeState] = React.useState(defaultMode)
  const mode = modeProp ?? modeState
  const [localApprovals, setLocalApprovals] = React.useState<
    Record<string, TimesheetApproval>
  >({})
  const periodStart = mode === "week" ? startOfWeek(rawStart) : rawStart
  const days =
    mode === "week"
      ? Array.from({ length: 7 }, (_, i) => addDays(periodStart, i))
      : [periodStart]
  const mine = entries.filter((e) => e.employeeId === employee.id)
  const rows = timesheetRows(mine, days, employee.hoursPerDay ?? 8)
  const sum = rows.reduce(
    (acc, r) => ({
      work: acc.work + r.work,
      travel: acc.travel + r.travel,
      break: acc.break + r.break,
      paid: acc.paid + r.paid,
      target: acc.target + r.target,
      overtime: acc.overtime + r.overtime,
    }),
    { work: 0, travel: 0, break: 0, paid: 0, target: 0, overtime: 0 }
  )
  const key = `${employee.id}:${periodStart}`
  const approval = localApprovals[key] ?? approvals[key] ?? "open"
  const id = React.useId()

  function setApproval(next: TimesheetApproval) {
    setLocalApprovals({ ...localApprovals, [key]: next })
    onApprovalChange?.(employee.id, periodStart, next)
  }

  function go(direction: -1 | 1) {
    const next = addDays(periodStart, direction * (mode === "week" ? 7 : 1))
    setStartState(next)
    onStartChange?.(next)
  }

  const dayEntries = mine
    .filter((e) => e.start.slice(0, 10) === periodStart)
    .sort((a, b) => a.start.localeCompare(b.start))
  const OT = (m: number) => (
    <span
      className={cn(
        "tabular-nums",
        m > 0 ? "text-warning" : m < 0 ? "text-muted-foreground" : undefined
      )}
    >
      {m > 0 ? "+" : ""}
      {hours(m)}
    </span>
  )

  return (
    <section
      aria-label={labels.label}
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Label htmlFor={`${id}-e`} className="sr-only">
          {labels.employee}
        </Label>
        <NativeSelect
          id={`${id}-e`}
          value={employee.id}
          onChange={(e) => {
            setEmployeeState(e.target.value)
            onEmployeeChange?.(e.target.value)
          }}
        >
          {employees.map((e) => (
            <NativeSelectOption key={e.id} value={e.id}>
              {e.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.previous}
            onClick={() => go(-1)}
          >
            <ChevronLeftIcon />
          </Button>
          <span
            className="min-w-36 text-center text-sm font-medium tabular-nums"
            aria-live="polite"
          >
            {mode === "week"
              ? `${formatDay(days[0]!, locale, { day: "numeric", month: "short" })} – ${formatDay(days[6]!, locale, { day: "numeric", month: "short", year: "numeric" })}`
              : formatDay(periodStart, locale, {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.next}
            onClick={() => go(1)}
          >
            <ChevronRightIcon />
          </Button>
        </div>
        <NativeSelect
          aria-label={`${labels.day}/${labels.week}`}
          value={mode}
          onChange={(e) => {
            const next = e.target.value as "day" | "week"
            setModeState(next)
            onModeChange?.(next)
          }}
        >
          <NativeSelectOption value="day">{labels.day}</NativeSelectOption>
          <NativeSelectOption value="week">{labels.week}</NativeSelectOption>
        </NativeSelect>
        <span
          className={cn(
            "ml-auto inline-flex h-6 items-center rounded-full px-2 text-xs font-medium",
            APPROVAL_TONES[approval]
          )}
        >
          {labels.approval[approval]}
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        {mode === "week" ? (
          <table className="w-full min-w-[36rem] text-sm">
            <thead className="bg-muted/60 text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-left font-medium">
                  {labels.date}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {labels.activity.work}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {labels.activity.travel}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {labels.activity.break}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {labels.paid}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {labels.target}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {labels.overtime}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.day}
                  className={cn(
                    "border-t",
                    !r.target && !r.paid && "text-muted-foreground"
                  )}
                >
                  <th scope="row" className="px-3 py-2 text-left font-normal">
                    {formatDay(r.day, locale, {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}
                  </th>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {r.work ? hours(r.work) : "—"}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {r.travel ? hours(r.travel) : "—"}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {r.break ? hours(r.break) : "—"}
                  </td>
                  <td className="px-3 py-2 text-right font-medium tabular-nums">
                    {r.paid ? hours(r.paid) : "—"}
                  </td>
                  <td className="px-3 py-2 text-right text-muted-foreground tabular-nums">
                    {r.target ? hours(r.target) : "—"}
                  </td>
                  <td className="px-3 py-2 text-right">
                    {r.paid || r.target ? OT(r.overtime) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t bg-muted/30 font-medium">
              <tr>
                <th scope="row" className="px-3 py-2 text-left">
                  {labels.total}
                </th>
                <td className="px-3 py-2 text-right tabular-nums">
                  {hours(sum.work)}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {hours(sum.travel)}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {hours(sum.break)}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {hours(sum.paid)}
                </td>
                <td className="px-3 py-2 text-right text-muted-foreground tabular-nums">
                  {hours(sum.target)}
                </td>
                <td className="px-3 py-2 text-right">{OT(sum.overtime)}</td>
              </tr>
            </tfoot>
          </table>
        ) : (
          <table className="w-full min-w-[28rem] text-sm">
            <thead className="bg-muted/60 text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-left font-medium">
                  {labels.times}
                </th>
                <th className="px-3 py-2 text-left font-medium">
                  {labels.job}
                </th>
                <th className="px-3 py-2 text-right font-medium">
                  {labels.total}
                </th>
              </tr>
            </thead>
            <tbody>
              {dayEntries.map((e) => (
                <tr key={e.id} className="border-t">
                  <td className="px-3 py-2 tabular-nums">
                    {formatTime(e.start)}–{e.end ? formatTime(e.end) : "…"}
                  </td>
                  <td className="px-3 py-2">
                    <span className="mr-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <span
                        className="size-2 rounded-full"
                        style={{ background: ACTIVITY_COLORS[e.activity] }}
                        aria-hidden
                      />
                      {labels.activity[e.activity]}
                    </span>
                    {e.activity !== "break" &&
                      (jobs.find((j) => j.id === e.jobId)?.title ?? "")}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {hours(entryMinutes(e))}
                  </td>
                </tr>
              ))}
              {!dayEntries.length && (
                <tr>
                  <td
                    colSpan={3}
                    className="px-3 py-6 text-center text-muted-foreground"
                  >
                    {labels.empty}
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot className="border-t bg-muted/30 text-xs">
              <tr>
                <td colSpan={3} className="px-3 py-2">
                  <span className="mr-4">
                    {labels.paid}{" "}
                    <b className="tabular-nums">{hours(sum.paid)}</b>
                  </span>
                  <span className="mr-4">
                    {labels.target}{" "}
                    <span className="tabular-nums">{hours(sum.target)}</span>
                  </span>
                  {labels.overtime} {OT(sum.overtime)}
                </td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {onExport && (
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              onExport({
                employee,
                from: days[0]!,
                to: days[days.length - 1]!,
                rows,
                entries: mine.filter((e) =>
                  days.includes(e.start.slice(0, 10))
                ),
              })
            }
          >
            <DownloadIcon /> {labels.export}
          </Button>
        )}
        <div className="ml-auto flex gap-2">
          {(approval === "open" || approval === "rejected") && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setApproval("submitted")}
            >
              <SendIcon /> {labels.submit}
            </Button>
          )}
          {canApprove && approval !== "approved" && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setApproval("rejected")}
                disabled={approval === "rejected"}
              >
                <XIcon /> {labels.reject}
              </Button>
              <Button size="sm" onClick={() => setApproval("approved")}>
                <CheckIcon /> {labels.approve}
              </Button>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
