"use client"

import {
  AlertTriangleIcon,
  CalendarPlusIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GripVerticalIcon,
  TruckIcon,
} from "lucide-react"
import * as React from "react"
import { flushSync } from "react-dom"

import {
  addDays,
  fill,
  formatDay,
  formatTime,
  fromMinutes,
  hours,
  type Job,
  type JobPriority,
  JOB_PRIORITY_LABELS,
  type Resource,
  startOfWeek,
  toMinutes,
  TRADE_LABELS,
  tradeColor,
  uid,
  usePropState,
  weekday,
} from "@/components/opngw/trades"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

export type { Job, Resource } from "@/components/opngw/trades"

/** A planned slot of a resource: a job (Einsatz) or an appointment (Termin). */
export interface DispatchAssignment {
  id: string
  resourceId: string
  jobId?: string
  title: string
  /** Wall clock times, `YYYY-MM-DDTHH:mm`. */
  start: string
  end: string
  kind?: "job" | "appointment"
  /** A trade key for the colour; by default the job's trade. */
  trade?: string
}

/** Vacation (Urlaub), sick leave (krank) or training (Schulung), whole days inclusive. */
export interface DispatchAbsence {
  id: string
  resourceId: string
  start: string
  end: string
  kind: "vacation" | "sick" | "training"
}

export type DispatchZoom = "day" | "week" | "2weeks"

/** A conflict of an assignment: another one at the same time, or an absence. */
export interface DispatchConflict {
  assignmentId: string
  resourceId: string
  kind: "overlap" | "absence"
  /** The other assignment or the absence. */
  withId: string
}

/** The texts of the dispatch board. */
export interface DispatchBoardLabels {
  label: string
  previous: string
  next: string
  today: string
  zoom: string
  day: string
  week: string
  twoWeeks: string
  team: string
  vehicles: string
  unplanned: string
  unplannedHint: string
  noUnplanned: string
  /** `{job}` */
  assign: string
  assignTitle: string
  assignDescription: string
  resource: string
  date: string
  from: string
  duration: string
  cancel: string
  save: string
  /** `{planned}` / `{capacity}` */
  capacity: string
  /** `{n}` */
  conflicts: string
  /** `{resource}`, `{a}`, `{b}`, `{day}` */
  overlap: string
  /** `{resource}`, `{a}`, `{absence}`, `{day}` */
  duringAbsence: string
  absence: Record<DispatchAbsence["kind"], string>
  appointment: string
  /** `{title}`, `{resource}`, `{from}`, `{to}` */
  bar: string
  barHint: string
  /** `{title}`, `{resource}`, `{from}`, `{to}` */
  moved: string
  /** `{title}`, `{resource}`, `{from}`, `{to}` */
  assigned: string
  conflictWarning: string
  /** The day picker of the list on narrow widths. */
  days: string
  /** A resource without assignments on the picked day (list on narrow widths). */
  nothingPlanned: string
  priority: Record<JobPriority, string>
  trades: Record<string, string>
}

export const DISPATCH_BOARD_LABELS: DispatchBoardLabels = {
  label: "Dispatch board",
  previous: "Previous",
  next: "Next",
  today: "Today",
  zoom: "Zoom",
  day: "Day",
  week: "Week",
  twoWeeks: "2 weeks",
  team: "Team",
  vehicles: "Vehicles",
  unplanned: "Unplanned jobs",
  unplannedHint: "Drag onto a person or van, or use Plan.",
  noUnplanned: "Everything is planned.",
  assign: "Plan {job}",
  assignTitle: "Plan job",
  assignDescription: "Choose who does the job and when.",
  resource: "Person or vehicle",
  date: "Day",
  from: "From",
  duration: "Hours",
  cancel: "Cancel",
  save: "Plan",
  capacity: "{planned} of {capacity}",
  conflicts: "{n} conflicts",
  overlap: "{resource}: “{a}” overlaps “{b}” on {day}",
  duringAbsence: "{resource}: “{a}” during {absence} on {day}",
  absence: { vacation: "Vacation", sick: "Sick", training: "Training" },
  appointment: "Appointment",
  bar: "{title}, {resource}, {from} to {to}",
  barHint:
    "Arrow keys move by the grid, Shift with arrows changes the end, Up and Down change the person, Enter opens.",
  moved: "{title} moved to {resource}, {from} to {to}",
  assigned: "{title} planned for {resource}, {from} to {to}",
  conflictWarning: "Conflict",
  days: "Days",
  nothingPlanned: "Nothing planned",
  priority: JOB_PRIORITY_LABELS,
  trades: TRADE_LABELS,
}

const SNAP: Record<DispatchZoom, number> = { day: 15, week: 30, "2weeks": 60 }
const DAY_WIDTH: Record<DispatchZoom, number> = {
  day: 880,
  week: 176,
  "2weeks": 92,
}
const LANE = 30

const ABSENCE_TONES: Record<DispatchAbsence["kind"], string> = {
  vacation: "text-info [--stripe:var(--info)]",
  sick: "text-destructive [--stripe:var(--destructive)]",
  training: "text-muted-foreground [--stripe:var(--muted-foreground)]",
}

/** Every pair of overlapping assignments of a resource and every assignment during an absence. */
export function findConflicts(
  assignments: DispatchAssignment[],
  absences: DispatchAbsence[] = []
): DispatchConflict[] {
  const conflicts: DispatchConflict[] = []
  const byResource = new Map<string, DispatchAssignment[]>()
  for (const a of assignments) {
    const list = byResource.get(a.resourceId) ?? []
    list.push(a)
    byResource.set(a.resourceId, list)
  }
  for (const [resourceId, list] of byResource) {
    const sorted = [...list].sort((a, b) => a.start.localeCompare(b.start))
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        const a = sorted[i]!
        const b = sorted[j]!
        if (b.start >= a.end) break
        conflicts.push({
          assignmentId: a.id,
          resourceId,
          kind: "overlap",
          withId: b.id,
        })
        conflicts.push({
          assignmentId: b.id,
          resourceId,
          kind: "overlap",
          withId: a.id,
        })
      }
    }
    for (const a of list) {
      for (const absence of absences) {
        if (absence.resourceId !== resourceId) continue
        if (
          a.start.slice(0, 10) <= absence.end &&
          a.end.slice(0, 10) >= absence.start
        )
          conflicts.push({
            assignmentId: a.id,
            resourceId,
            kind: "absence",
            withId: absence.id,
          })
      }
    }
  }
  return conflicts
}

/** The days a zoom shows from `start`: one day, or the weekdays of one or two weeks. */
export function dispatchDays(
  start: string,
  zoom: DispatchZoom,
  weekends = false
): string[] {
  if (zoom === "day") return [start]
  const first = startOfWeek(start)
  const count = zoom === "week" ? 7 : 14
  return Array.from({ length: count }, (_, i) => addDays(first, i)).filter(
    (d) => weekends || weekday(d) < 5
  )
}

interface Drag {
  id: string
  mode: "move" | "resize"
  pointerX: number
  pointerY: number
  x: number
  width: number
  dx: number
  dy: number
  resourceId: string
  moved: boolean
}

/**
 * A dispatch board (Plantafel): people and vehicles as rows, days and hours as columns, jobs and
 * appointments as bars. Drag a bar to move it in time or to another row, drag its right edge to
 * change the end, drag unplanned jobs from the side list onto a row. Overlaps and work during an
 * absence are flagged on the bar and listed; absences (vacation, sick, training) are shaded, and
 * each row has a capacity bar for the visible days. Day, week and two-week zoom. Every bar is a
 * button: the arrow keys move it, Shift + arrows resize it, Up and Down move it to the previous
 * or next row; unplanned jobs have a Plan dialog. Changes go out through `onAssignmentChange` and
 * `onAssign`.
 */
export function DispatchBoard({
  resources,
  assignments: assignmentsProp,
  absences = [],
  jobs = [],
  unplanned = [],
  today,
  start: startProp,
  defaultStart,
  onStartChange,
  zoom: zoomProp,
  defaultZoom = "week",
  onZoomChange,
  hours: [h0, h1] = [6, 19],
  weekends = false,
  onAssignmentChange,
  onAssign,
  onAssignmentOpen,
  locale = "de-DE",
  labels: custom,
  className,
}: {
  resources: Resource[]
  assignments: DispatchAssignment[]
  absences?: DispatchAbsence[]
  /** Jobs to look up the trade (colour) and priority of the bars. */
  jobs?: Job[]
  /** Jobs that still need a slot, for the side list. */
  unplanned?: Job[]
  /** `YYYY-MM-DD`, highlighted; also where Today jumps. */
  today: string
  /** The first day shown (the week of it in week zoom). */
  start?: string
  defaultStart?: string
  onStartChange?: (start: string) => void
  zoom?: DispatchZoom
  defaultZoom?: DispatchZoom
  onZoomChange?: (zoom: DispatchZoom) => void
  /** The visible hours of a day, `[from, to]`. */
  hours?: [number, number]
  weekends?: boolean
  /** A bar was moved or resized; `previous` is the state before. */
  onAssignmentChange?: (
    next: DispatchAssignment,
    previous: DispatchAssignment,
    conflicts: DispatchConflict[]
  ) => void
  /** An unplanned job got a slot. */
  onAssign?: (assignment: DispatchAssignment, job: Job) => void
  onAssignmentOpen?: (assignment: DispatchAssignment) => void
  locale?: string
  labels?: Partial<DispatchBoardLabels>
  className?: string
}) {
  const labels = { ...DISPATCH_BOARD_LABELS, ...custom }
  const [assignments, setAssignments] = usePropState(assignmentsProp)
  const [planned, setPlanned] = React.useState<string[]>([])
  const [startState, setStartState] = React.useState(defaultStart ?? today)
  const start = startProp ?? startState
  const [zoomState, setZoomState] = React.useState(defaultZoom)
  const zoom = zoomProp ?? zoomState
  const [drag, setDrag] = React.useState<Drag | null>(null)
  const [dropTarget, setDropTarget] = React.useState<{
    resourceId: string
    x: number
  } | null>(null)
  const [draggingJob, setDraggingJob] = React.useState<Job | null>(null)
  const [dialogJob, setDialogJob] = React.useState<Job | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const [listDayState, setListDay] = React.useState<string | null>(null)
  const hintId = React.useId()

  const days = dispatchDays(start, zoom, weekends)
  const dayWidth = DAY_WIDTH[zoom]
  const span = (h1 - h0) * 60
  const width = days.length * dayWidth
  const snap = SNAP[zoom]
  const byId = new Map(resources.map((r) => [r.id, r]))
  const jobById = new Map(jobs.map((j) => [j.id, j]))
  const conflicts = findConflicts(assignments, absences)
  const conflicted = new Set(conflicts.map((c) => c.assignmentId))
  const conflictPairs = conflicts.filter(
    (c) => c.kind === "absence" || c.assignmentId < c.withId
  )
  const openJobs = unplanned.filter((j) => !planned.includes(j.id))
  // The day the list shows on narrow widths: the picked one, else today, else the first.
  const listDay =
    listDayState && days.includes(listDayState)
      ? listDayState
      : days.includes(today)
        ? today
        : days[0]!

  /* geometry ----------------------------------------------------------------------------------- */

  function xOf(wall: string) {
    const d = wall.slice(0, 10)
    let i = days.indexOf(d)
    if (i < 0) {
      if (d < days[0]!) return 0
      if (d > days[days.length - 1]!) return width
      i = days.findIndex((day) => day > d)
      return i * dayWidth
    }
    const m = Number(wall.slice(11, 13)) * 60 + Number(wall.slice(14, 16))
    const frac = Math.min(1, Math.max(0, (m - h0 * 60) / span))
    return i * dayWidth + frac * dayWidth
  }

  function wallAt(x: number) {
    const clamped = Math.min(Math.max(x, 0), width - 1)
    const i = Math.min(days.length - 1, Math.floor(clamped / dayWidth))
    const frac = (clamped - i * dayWidth) / dayWidth
    const m = Math.round((h0 * 60 + frac * span) / snap) * snap
    return fromMinutes(toMinutes(days[i]!) + Math.min(m, h1 * 60))
  }

  /** Clamps a slot to the visible hours of its day, keeping the duration where it fits. */
  function fit(startWall: string, minutes: number) {
    const dayStart = toMinutes(startWall.slice(0, 10))
    let s = toMinutes(startWall)
    s = Math.max(s, dayStart + h0 * 60)
    const end = Math.min(s + minutes, dayStart + h1 * 60)
    s = Math.min(s, end - snap)
    return { start: fromMinutes(s), end: fromMinutes(end) }
  }

  /* changes ------------------------------------------------------------------------------------ */

  function commit(next: DispatchAssignment, verb: "moved" | "assigned") {
    const previous = assignments.find((a) => a.id === next.id)
    const list = previous
      ? assignments.map((a) => (a.id === next.id ? next : a))
      : [...assignments, next]
    setAssignments(list)
    const newConflicts = findConflicts(list, absences).filter(
      (c) => c.assignmentId === next.id
    )
    const text = fill(labels[verb], {
      title: next.title,
      resource: byId.get(next.resourceId)?.name ?? "",
      from: `${formatDay(next.start, locale, { weekday: "short", day: "numeric", month: "short" })} ${formatTime(next.start)}`,
      to: formatTime(next.end),
    })
    setAnnouncement(
      newConflicts.length ? `${text}. ${labels.conflictWarning}.` : text
    )
    if (previous) onAssignmentChange?.(next, previous, newConflicts)
    return list
  }

  function planJob(
    job: Job,
    resourceId: string,
    startWall: string,
    minutes?: number
  ) {
    const slot = fit(
      startWall,
      minutes ?? Math.min((job.hoursPlanned ?? 4) * 60, 8 * 60)
    )
    const assignment: DispatchAssignment = {
      id: uid("slot"),
      resourceId,
      jobId: job.id,
      title: job.title,
      start: slot.start,
      end: slot.end,
      kind: "job",
    }
    commit(assignment, "assigned")
    setPlanned((p) => [...p, job.id])
    onAssign?.(assignment, job)
  }

  function navigate(direction: -1 | 1 | 0) {
    const step = zoom === "day" ? 1 : zoom === "week" ? 7 : 14
    let next = direction === 0 ? today : addDays(start, direction * step)
    if (zoom === "day" && !weekends)
      while (weekday(next) > 4) next = addDays(next, direction === -1 ? -1 : 1)
    setStartState(next)
    onStartChange?.(next)
  }

  /* bar interaction ---------------------------------------------------------------------------- */

  function onBarPointerDown(
    event: React.PointerEvent<HTMLElement>,
    a: DispatchAssignment,
    mode: Drag["mode"]
  ) {
    if (event.button !== 0) return
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    const x = xOf(a.start)
    setDrag({
      id: a.id,
      mode,
      pointerX: event.clientX,
      pointerY: event.clientY,
      x,
      width: Math.max(xOf(a.end) - x, 6),
      dx: 0,
      dy: 0,
      resourceId: a.resourceId,
      moved: false,
    })
  }

  function onBarPointerMove(event: React.PointerEvent<HTMLElement>) {
    if (!drag) return
    const dx = event.clientX - drag.pointerX
    const dy = event.clientY - drag.pointerY
    let resourceId = drag.resourceId
    if (drag.mode === "move") {
      const row = document
        .elementsFromPoint(event.clientX, event.clientY)
        .find((el) => el.hasAttribute("data-resource-row")) as
        HTMLElement | undefined
      resourceId = row?.dataset.resourceRow ?? resourceId
    }
    setDrag({
      ...drag,
      dx,
      dy: drag.mode === "move" ? dy : 0,
      resourceId,
      moved: drag.moved || Math.abs(dx) > 3 || Math.abs(dy) > 3,
    })
  }

  function preview(a: DispatchAssignment, d: Drag): DispatchAssignment {
    const duration = toMinutes(a.end) - toMinutes(a.start)
    if (d.mode === "resize") {
      const end = wallAt(d.x + d.width + d.dx)
      const minEnd = fromMinutes(toMinutes(a.start) + snap)
      return { ...a, end: end > minEnd ? end : minEnd }
    }
    const startWall = wallAt(d.x + d.dx)
    return { ...a, resourceId: d.resourceId, ...fit(startWall, duration) }
  }

  function onBarPointerUp(a: DispatchAssignment) {
    if (!drag) return
    const d = drag
    setDrag(null)
    if (!d.moved) {
      onAssignmentOpen?.(a)
      return
    }
    const next = preview(a, d)
    if (
      next.start !== a.start ||
      next.end !== a.end ||
      next.resourceId !== a.resourceId
    )
      commit(next, "moved")
  }

  function onBarKeyDown(event: React.KeyboardEvent, a: DispatchAssignment) {
    const order = resources.map((r) => r.id)
    let next: DispatchAssignment | null = null
    const step = event.altKey ? 60 : snap
    const shift = (wall: string, m: number) => fromMinutes(toMinutes(wall) + m)
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowRight": {
        const m = event.key === "ArrowLeft" ? -step : step
        if (event.shiftKey) {
          const end = shift(a.end, m)
          if (toMinutes(end) - toMinutes(a.start) >= snap) next = { ...a, end }
        } else next = { ...a, start: shift(a.start, m), end: shift(a.end, m) }
        break
      }
      case "ArrowUp":
      case "ArrowDown": {
        const i =
          order.indexOf(a.resourceId) + (event.key === "ArrowUp" ? -1 : 1)
        if (i >= 0 && i < order.length) next = { ...a, resourceId: order[i]! }
        break
      }
      case "Enter":
      case " ":
        event.preventDefault()
        onAssignmentOpen?.(a)
        return
      default:
        return
    }
    event.preventDefault()
    if (!next) return
    const target = next
    flushSync(() => commit(target, "moved"))
    document
      .querySelector<HTMLElement>(`[data-assignment="${CSS.escape(a.id)}"]`)
      ?.focus()
  }

  /* render ------------------------------------------------------------------------------------- */

  const rangeLabel =
    days.length === 1
      ? formatDay(days[0]!, locale, {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : `${formatDay(days[0]!, locale, { day: "numeric", month: "short" })} – ${formatDay(days[days.length - 1]!, locale, { day: "numeric", month: "short", year: "numeric" })}`

  const groups: [string, Resource[]][] = [
    [labels.team, resources.filter((r) => r.kind !== "vehicle")],
    [labels.vehicles, resources.filter((r) => r.kind === "vehicle")],
  ]

  return (
    <section
      aria-label={labels.label}
      className={cn("@container flex min-h-0 flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.previous}
            onClick={() => navigate(-1)}
          >
            <ChevronLeftIcon />
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate(0)}>
            {labels.today}
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.next}
            onClick={() => navigate(1)}
          >
            <ChevronRightIcon />
          </Button>
        </div>
        <h2 className="text-sm font-medium tabular-nums" aria-live="polite">
          {rangeLabel}
        </h2>
        <div className="ml-auto flex items-center gap-2">
          {conflicts.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
              <AlertTriangleIcon className="size-3.5" aria-hidden />
              {fill(labels.conflicts, {
                n: conflictPairs.length,
              })}
            </span>
          )}
          <ToggleGroup
            aria-label={labels.zoom}
            value={[zoom]}
            onValueChange={(value: string[]) => {
              const next = value[0] as DispatchZoom | undefined
              if (!next) return
              setZoomState(next)
              onZoomChange?.(next)
            }}
            variant="outline"
            size="sm"
          >
            <ToggleGroupItem value="day">{labels.day}</ToggleGroupItem>
            <ToggleGroupItem value="week">{labels.week}</ToggleGroupItem>
            <ToggleGroupItem value="2weeks">{labels.twoWeeks}</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {/* Below @5xl the panes stack and scroll together; from @5xl they sit side by side. */}
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto *:shrink-0 @5xl:flex-row @5xl:overflow-visible @5xl:*:shrink">
        {/* Narrow widths: one day at a time, the people and vans as a list. */}
        <div className="flex min-w-0 flex-col gap-2 @xl:hidden">
          {days.length > 1 && (
            <div
              role="group"
              aria-label={labels.days}
              className="flex [scrollbar-width:none] gap-1 overflow-x-auto"
            >
              {days.map((d) => (
                <Button
                  key={d}
                  variant={d === listDay ? "default" : "outline"}
                  aria-pressed={d === listDay}
                  className="h-11 min-w-12 shrink-0 flex-col gap-0 px-2 text-xs leading-tight"
                  onClick={() => setListDay(d)}
                >
                  <span className="font-normal opacity-80">
                    {formatDay(d, locale, { weekday: "short" })}
                  </span>
                  <span className="font-medium tabular-nums">
                    {formatDay(d, locale, { day: "numeric" })}
                  </span>
                </Button>
              ))}
            </div>
          )}
          {groups.map(([title, list]) =>
            list.length ? (
              <section
                key={title}
                aria-label={title}
                className="overflow-hidden rounded-xl border bg-card"
              >
                <h3 className="border-b bg-muted/60 px-3 py-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                  {title}
                </h3>
                <ul className="divide-y">
                  {list.map((resource) => {
                    const absence = absences.find(
                      (ab) =>
                        ab.resourceId === resource.id &&
                        ab.start <= listDay &&
                        ab.end >= listDay
                    )
                    const items = assignments
                      .filter(
                        (a) =>
                          a.resourceId === resource.id &&
                          a.start.slice(0, 10) <= listDay &&
                          a.end.slice(0, 10) >= listDay
                      )
                      .sort((a, b) => a.start.localeCompare(b.start))
                    return (
                      <li key={resource.id} className="flex gap-3 px-3 py-2.5">
                        {resource.kind === "vehicle" ? (
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                            <TruckIcon
                              className="size-4 text-muted-foreground"
                              aria-hidden
                            />
                          </span>
                        ) : (
                          <UserAvatar
                            name={resource.name}
                            email={resource.email ?? resource.id}
                            className="size-8"
                          />
                        )}
                        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                          <div className="flex items-baseline gap-2">
                            <span className="truncate text-sm font-medium">
                              {resource.name}
                            </span>
                            {resource.role && (
                              <span className="truncate text-xs text-muted-foreground">
                                {resource.role}
                              </span>
                            )}
                            {absence && (
                              <span
                                className={cn(
                                  "ml-auto shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium",
                                  ABSENCE_TONES[absence.kind]
                                )}
                              >
                                {labels.absence[absence.kind]}
                              </span>
                            )}
                          </div>
                          {items.length ? (
                            <ul className="flex flex-col gap-1">
                              {items.map((a) => {
                                const job = a.jobId
                                  ? jobById.get(a.jobId)
                                  : undefined
                                const trade = a.trade ?? job?.trade
                                const color = trade
                                  ? tradeColor(trade)
                                  : "var(--muted-foreground)"
                                const bad = conflicted.has(a.id)
                                const sameDay =
                                  a.start.slice(0, 10) === a.end.slice(0, 10)
                                return (
                                  <li key={a.id}>
                                    <button
                                      type="button"
                                      disabled={!onAssignmentOpen}
                                      onClick={() => onAssignmentOpen?.(a)}
                                      className={cn(
                                        "flex min-h-11 w-full items-center gap-2 rounded-md border px-2 py-1 text-left text-sm disabled:cursor-default",
                                        a.kind === "appointment" &&
                                          "border-dashed",
                                        bad
                                          ? "border-destructive ring-2 ring-destructive/40"
                                          : "border-transparent"
                                      )}
                                      style={{
                                        background: `color-mix(in oklch, ${color} 18%, var(--card))`,
                                      }}
                                    >
                                      {bad && (
                                        <AlertTriangleIcon
                                          className="size-3.5 shrink-0 text-destructive"
                                          aria-label={labels.conflictWarning}
                                        />
                                      )}
                                      <span className="min-w-0 flex-1 truncate font-medium">
                                        {a.title}
                                      </span>
                                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                                        {sameDay
                                          ? `${formatTime(a.start)}–${formatTime(a.end)}`
                                          : `${formatDay(a.start, locale, { day: "numeric", month: "short" })} – ${formatDay(a.end, locale, { day: "numeric", month: "short" })}`}
                                      </span>
                                    </button>
                                  </li>
                                )
                              })}
                            </ul>
                          ) : (
                            !absence && (
                              <p className="text-xs text-muted-foreground">
                                {labels.nothingPlanned}
                              </p>
                            )
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ) : null
          )}
        </div>
        <div className="hidden max-h-[32rem] min-h-0 min-w-0 flex-1 overflow-auto rounded-xl border bg-card @xl:block @5xl:max-h-none">
          <div className="relative" style={{ width: width + 224 }}>
            {/* header */}
            <div className="sticky top-0 z-20 flex border-b bg-card">
              <div className="sticky left-0 z-10 w-56 shrink-0 border-r bg-card" />
              {days.map((d) => (
                <div
                  key={d}
                  className={cn(
                    "shrink-0 border-r px-2 py-1.5 text-xs last:border-r-0",
                    d === today && "bg-primary/5"
                  )}
                  style={{ width: dayWidth }}
                >
                  <div
                    className={cn("font-medium", d === today && "text-primary")}
                  >
                    {formatDay(
                      d,
                      locale,
                      zoom === "2weeks"
                        ? { weekday: "short", day: "numeric" }
                        : { weekday: "short", day: "numeric", month: "short" }
                    )}
                  </div>
                  {zoom !== "2weeks" && (
                    <div className="relative mt-1 h-3.5 text-[10px] text-muted-foreground tabular-nums">
                      {Array.from({ length: h1 - h0 }, (_, i) => h0 + i)
                        .filter((h) => zoom === "day" || h % 3 === 0)
                        .map((h) => (
                          <span
                            key={h}
                            className="absolute -translate-x-1/2 first:translate-x-0"
                            style={{
                              left:
                                ((h - h0) * 60 * dayWidth) / span -
                                (h === h0 ? 0 : 0),
                            }}
                          >
                            {h}
                          </span>
                        ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {groups.map(([title, list]) =>
              list.length ? (
                <div key={title} role="rowgroup" aria-label={title}>
                  <div className="sticky left-0 z-10 w-56 border-b bg-muted/60 px-3 py-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                    {title}
                  </div>
                  {list.map((resource) => {
                    const rowAssignments = assignments.filter(
                      (a) =>
                        a.resourceId === resource.id &&
                        days.some(
                          (d) =>
                            a.start.slice(0, 10) <= d && a.end.slice(0, 10) >= d
                        )
                    )
                    const lanes = layoutLanes(rowAssignments)
                    const laneCount = Math.max(
                      1,
                      ...[...lanes.values()].map((l) => l + 1)
                    )
                    const height = Math.max(56, laneCount * LANE + 12)
                    const rowAbsences = absences.filter(
                      (ab) => ab.resourceId === resource.id
                    )
                    const absentDays = days.filter((d) =>
                      rowAbsences.some((ab) => ab.start <= d && ab.end >= d)
                    )
                    const capacity =
                      (days.length - absentDays.length) *
                      (resource.hoursPerDay ?? 8) *
                      60
                    const plannedMinutes = rowAssignments.reduce((sum, a) => {
                      const s = Math.max(
                        toMinutes(a.start),
                        toMinutes(days[0]!)
                      )
                      const e = Math.min(
                        toMinutes(a.end),
                        toMinutes(addDays(days[days.length - 1]!, 1))
                      )
                      return sum + Math.max(0, e - s)
                    }, 0)
                    const load = capacity
                      ? plannedMinutes / capacity
                      : plannedMinutes
                        ? 2
                        : 0
                    const isTarget =
                      (drag &&
                        drag.mode === "move" &&
                        drag.moved &&
                        drag.resourceId === resource.id) ||
                      dropTarget?.resourceId === resource.id
                    return (
                      <div
                        key={resource.id}
                        className="flex border-b last:border-b-0"
                        style={{ minHeight: height }}
                      >
                        <div className="sticky left-0 z-10 flex w-56 shrink-0 items-center gap-2 border-r bg-card px-3 py-2">
                          {resource.kind === "vehicle" ? (
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted">
                              <TruckIcon
                                className="size-4 text-muted-foreground"
                                aria-hidden
                              />
                            </span>
                          ) : (
                            <UserAvatar
                              name={resource.name}
                              email={resource.email ?? resource.id}
                              className="size-7"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-medium">
                              {resource.name}
                            </div>
                            {resource.role && (
                              <div className="truncate text-xs text-muted-foreground">
                                {resource.role}
                              </div>
                            )}
                            <div
                              className="mt-1 flex items-center gap-1.5"
                              role="meter"
                              aria-label={fill(labels.capacity, {
                                planned: hours(plannedMinutes),
                                capacity: hours(capacity),
                              })}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={Math.round(load * 100)}
                            >
                              <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                                <div
                                  className={cn(
                                    "h-full rounded-full",
                                    load > 1
                                      ? "bg-destructive"
                                      : load > 0.9
                                        ? "bg-warning"
                                        : "bg-success"
                                  )}
                                  style={{
                                    width: `${Math.min(load, 1) * 100}%`,
                                  }}
                                />
                              </div>
                              <span
                                className={cn(
                                  "text-[10px] tabular-nums",
                                  load > 1
                                    ? "text-destructive"
                                    : "text-muted-foreground"
                                )}
                              >
                                {Math.round(load * 100)}%
                              </span>
                            </div>
                          </div>
                        </div>
                        <div
                          data-resource-row={resource.id}
                          className={cn(
                            "relative shrink-0",
                            isTarget && "bg-primary/5"
                          )}
                          style={{ width }}
                          onDragOver={(e) => {
                            if (!draggingJob) return
                            e.preventDefault()
                            e.dataTransfer.dropEffect = "copy"
                            const x =
                              e.clientX -
                              e.currentTarget.getBoundingClientRect().left
                            if (
                              dropTarget?.resourceId !== resource.id ||
                              Math.abs(dropTarget.x - x) > 4
                            )
                              setDropTarget({ resourceId: resource.id, x })
                          }}
                          onDragLeave={(e) => {
                            if (
                              !e.currentTarget.contains(e.relatedTarget as Node)
                            )
                              setDropTarget(null)
                          }}
                          onDrop={(e) => {
                            e.preventDefault()
                            const job = draggingJob
                            setDropTarget(null)
                            setDraggingJob(null)
                            if (!job) return
                            const x =
                              e.clientX -
                              e.currentTarget.getBoundingClientRect().left
                            planJob(job, resource.id, wallAt(x))
                          }}
                        >
                          {days.map((d, i) => (
                            <div
                              key={d}
                              aria-hidden
                              className={cn(
                                "absolute inset-y-0 border-r border-dashed last:border-r-0",
                                d === today && "bg-primary/5"
                              )}
                              style={{ left: i * dayWidth, width: dayWidth }}
                            />
                          ))}
                          {days.map((d, i) => {
                            const absence = rowAbsences.find(
                              (ab) => ab.start <= d && ab.end >= d
                            )
                            if (!absence) return null
                            return (
                              <div
                                key={`ab-${d}`}
                                className={cn(
                                  "absolute inset-y-0 flex items-start p-1 text-[10px] font-medium",
                                  ABSENCE_TONES[absence.kind]
                                )}
                                style={{
                                  left: i * dayWidth,
                                  width: dayWidth,
                                  backgroundImage:
                                    "repeating-linear-gradient(135deg, color-mix(in oklch, var(--stripe) 16%, transparent) 0 6px, transparent 6px 12px)",
                                }}
                              >
                                {labels.absence[absence.kind]}
                              </div>
                            )
                          })}
                          {dropTarget?.resourceId === resource.id &&
                            draggingJob && (
                              <div
                                aria-hidden
                                className="pointer-events-none absolute top-1.5 rounded-md border-2 border-dashed border-primary bg-primary/10"
                                style={{
                                  left: xOf(wallAt(dropTarget.x)),
                                  width: Math.max(
                                    12,
                                    (Math.min(
                                      (draggingJob.hoursPlanned ?? 4) * 60,
                                      480
                                    ) /
                                      span) *
                                      dayWidth
                                  ),
                                  height: LANE - 4,
                                }}
                              />
                            )}
                          {drag?.moved &&
                            drag.mode === "move" &&
                            drag.resourceId === resource.id &&
                            (() => {
                              const a = assignments.find(
                                (x) => x.id === drag.id
                              )
                              if (!a) return null
                              const p = preview(a, drag)
                              return (
                                <div
                                  aria-hidden
                                  className="pointer-events-none absolute top-1.5 rounded-md border-2 border-dashed border-primary"
                                  style={{
                                    left: xOf(p.start),
                                    width: Math.max(
                                      xOf(p.end) - xOf(p.start),
                                      6
                                    ),
                                    height: LANE - 4,
                                  }}
                                />
                              )
                            })()}
                          {rowAssignments.map((a) => {
                            const active = drag?.id === a.id ? drag : null
                            const shown = active ? preview(a, active) : a
                            const left =
                              active?.mode === "move"
                                ? active.x + active.dx
                                : xOf(shown.start)
                            const w = Math.max(
                              xOf(shown.end) - xOf(shown.start),
                              6
                            )
                            const job = a.jobId
                              ? jobById.get(a.jobId)
                              : undefined
                            const trade = a.trade ?? job?.trade
                            const color = trade
                              ? tradeColor(trade)
                              : "var(--muted-foreground)"
                            const bad = conflicted.has(a.id)
                            const resourceName = resource.name
                            return (
                              <div
                                key={a.id}
                                className={cn(
                                  "group/bar absolute flex items-stretch overflow-hidden rounded-md border text-xs shadow-xs",
                                  a.kind === "appointment" && "border-dashed",
                                  bad
                                    ? "border-destructive ring-2 ring-destructive/40"
                                    : "border-transparent",
                                  active && "z-30 shadow-lg",
                                  active?.moved && "opacity-90"
                                )}
                                style={{
                                  left:
                                    active?.mode === "move"
                                      ? left
                                      : xOf(a.start),
                                  width:
                                    active?.mode === "resize"
                                      ? w
                                      : Math.max(xOf(a.end) - xOf(a.start), 6),
                                  top: 6 + (lanes.get(a.id) ?? 0) * LANE,
                                  height: LANE - 4,
                                  transform:
                                    active?.mode === "move"
                                      ? `translateY(${active.dy}px)`
                                      : undefined,
                                  background: `color-mix(in oklch, ${color} 22%, var(--card))`,
                                  boxShadow: `inset 0 0 0 1px color-mix(in oklch, ${color} 45%, transparent)`,
                                }}
                              >
                                <button
                                  type="button"
                                  data-assignment={a.id}
                                  aria-label={
                                    fill(labels.bar, {
                                      title: a.title,
                                      resource: resourceName,
                                      from: `${formatDay(a.start, locale, { weekday: "short", day: "numeric" })} ${formatTime(a.start)}`,
                                      to: formatTime(a.end),
                                    }) +
                                    (bad ? `, ${labels.conflictWarning}` : "")
                                  }
                                  aria-describedby={hintId}
                                  className="flex min-w-0 flex-1 cursor-grab touch-none items-center gap-1 pr-1 pl-2 text-left outline-none select-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
                                  onPointerDown={(e) =>
                                    onBarPointerDown(e, a, "move")
                                  }
                                  onPointerMove={onBarPointerMove}
                                  onPointerUp={() => onBarPointerUp(a)}
                                  onPointerCancel={() => setDrag(null)}
                                  onKeyDown={(e) => onBarKeyDown(e, a)}
                                >
                                  {bad && (
                                    <AlertTriangleIcon
                                      className="size-3 shrink-0 text-destructive"
                                      aria-hidden
                                    />
                                  )}
                                  <span className="truncate font-medium">
                                    {a.title}
                                  </span>
                                  {zoom === "day" && (
                                    <span className="shrink-0 text-muted-foreground tabular-nums">
                                      {formatTime(shown.start)}–
                                      {formatTime(shown.end)}
                                    </span>
                                  )}
                                </button>
                                <span
                                  aria-hidden
                                  className="flex w-2 shrink-0 cursor-ew-resize touch-none items-center justify-center opacity-0 group-hover/bar:opacity-100 hover:bg-foreground/10"
                                  onPointerDown={(e) =>
                                    onBarPointerDown(e, a, "resize")
                                  }
                                  onPointerMove={onBarPointerMove}
                                  onPointerUp={() => onBarPointerUp(a)}
                                  onPointerCancel={() => setDrag(null)}
                                >
                                  <GripVerticalIcon className="size-3" />
                                </span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : null
            )}
          </div>
        </div>

        <aside
          className="flex max-h-80 w-full shrink-0 flex-col rounded-xl border bg-card @5xl:max-h-none @5xl:w-72"
          aria-label={labels.unplanned}
        >
          <div className="border-b px-3 py-2">
            <h3 className="text-sm font-medium">
              {labels.unplanned}{" "}
              <span className="text-muted-foreground tabular-nums">
                {openJobs.length}
              </span>
            </h3>
            <p className="text-xs text-muted-foreground">
              {labels.unplannedHint}
            </p>
          </div>
          <ul className="flex-1 space-y-2 overflow-y-auto p-2">
            {openJobs.map((job) => (
              <li
                key={job.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/x-job", job.id)
                  e.dataTransfer.effectAllowed = "copy"
                  setDraggingJob(job)
                }}
                onDragEnd={() => {
                  setDraggingJob(null)
                  setDropTarget(null)
                }}
                className={cn(
                  "cursor-grab rounded-lg border bg-background p-2 active:cursor-grabbing",
                  draggingJob?.id === job.id && "opacity-50"
                )}
              >
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span
                    aria-hidden
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: tradeColor(job.trade) }}
                  />
                  <span className="font-mono">{job.number}</span>
                  <span>{labels.trades[job.trade] ?? job.trade}</span>
                  {job.hoursPlanned ? (
                    <span className="ml-auto tabular-nums">
                      {job.hoursPlanned} h
                    </span>
                  ) : null}
                </div>
                <div className="mt-0.5 text-sm font-medium">{job.title}</div>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs text-muted-foreground">
                    {job.customer.name}
                  </span>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => setDialogJob(job)}
                    aria-label={fill(labels.assign, { job: job.title })}
                  >
                    <CalendarPlusIcon /> {labels.save}
                  </Button>
                </div>
              </li>
            ))}
            {!openJobs.length && (
              <li className="p-4 text-center text-xs text-muted-foreground">
                {labels.noUnplanned}
              </li>
            )}
          </ul>
        </aside>
      </div>

      {conflicts.length > 0 && (
        <ul
          className="grid gap-1 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs"
          aria-label={fill(labels.conflicts, { n: conflictPairs.length })}
        >
          {conflictPairs.map((c) => {
            const a = assignments.find((x) => x.id === c.assignmentId)!
            const resource = byId.get(c.resourceId)?.name ?? ""
            const dayText = formatDay(a.start, locale, {
              weekday: "short",
              day: "numeric",
              month: "short",
            })
            const text =
              c.kind === "overlap"
                ? fill(labels.overlap, {
                    resource,
                    a: a.title,
                    b: assignments.find((x) => x.id === c.withId)?.title ?? "",
                    day: dayText,
                  })
                : fill(labels.duringAbsence, {
                    resource,
                    a: a.title,
                    absence:
                      labels.absence[
                        absences.find((x) => x.id === c.withId)!.kind
                      ],
                    day: dayText,
                  })
            return (
              <li
                key={`${c.assignmentId}-${c.withId}`}
                className="flex items-center gap-2 text-destructive"
              >
                <AlertTriangleIcon className="size-3.5 shrink-0" aria-hidden />
                <button
                  type="button"
                  className="text-left hover:underline focus-visible:underline focus-visible:outline-none"
                  onClick={() => {
                    const date = a.start.slice(0, 10)
                    if (!days.includes(date)) {
                      setStartState(date)
                      onStartChange?.(date)
                    }
                    document
                      .querySelector<HTMLElement>(
                        `[data-assignment="${CSS.escape(a.id)}"]`
                      )
                      ?.focus()
                  }}
                >
                  {text}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <p id={hintId} className="sr-only">
        {labels.barHint}
      </p>
      <p className="sr-only" aria-live="assertive">
        {announcement}
      </p>

      <AssignDialog
        job={dialogJob}
        resources={resources}
        days={days}
        today={today}
        hours={[h0, h1]}
        labels={labels}
        locale={locale}
        onClose={() => setDialogJob(null)}
        onSave={(resourceId, startWall, minutes) => {
          if (dialogJob) planJob(dialogJob, resourceId, startWall, minutes)
          setDialogJob(null)
        }}
      />
    </section>
  )
}

/** Lane index per assignment so overlapping bars stack instead of covering each other. */
function layoutLanes(list: DispatchAssignment[]) {
  const lanes = new Map<string, number>()
  const ends: string[] = []
  for (const a of [...list].sort((x, y) => x.start.localeCompare(y.start))) {
    let lane = ends.findIndex((end) => end <= a.start)
    if (lane < 0) lane = ends.length
    ends[lane] = a.end
    lanes.set(a.id, lane)
  }
  return lanes
}

function AssignDialog({
  job,
  resources,
  days,
  today,
  hours: [h0, h1],
  labels,
  locale,
  onClose,
  onSave,
}: {
  job: Job | null
  resources: Resource[]
  days: string[]
  today: string
  hours: [number, number]
  labels: DispatchBoardLabels
  locale: string
  onClose: () => void
  onSave: (resourceId: string, start: string, minutes: number) => void
}) {
  const id = React.useId()
  return (
    <Dialog open={!!job} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            const time = String(
              data.get("time") || `${String(h0 + 1).padStart(2, "0")}:00`
            )
            const hoursValue = Number(
              String(data.get("hours")).replace(",", ".")
            )
            onSave(
              String(data.get("resource")),
              `${data.get("day")}T${time}`,
              Math.max(0.25, Math.min(hoursValue || 1, h1 - h0)) * 60
            )
          }}
        >
          <DialogHeader>
            <DialogTitle>{labels.assignTitle}</DialogTitle>
            <DialogDescription>
              {job ? `${job.number} · ${job.title}` : labels.assignDescription}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-r`}>{labels.resource}</Label>
            <NativeSelect
              id={`${id}-r`}
              name="resource"
              className="w-full"
              defaultValue={job?.assignees[0] ?? resources[0]?.id}
            >
              {resources.map((r) => (
                <NativeSelectOption key={r.id} value={r.id}>
                  {r.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-d`}>{labels.date}</Label>
              <NativeSelect
                id={`${id}-d`}
                name="day"
                className="w-full"
                defaultValue={days.includes(today) ? today : days[0]}
              >
                {days.map((d) => (
                  <NativeSelectOption key={d} value={d}>
                    {formatDay(d, locale, {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-t`}>{labels.from}</Label>
              <Input
                id={`${id}-t`}
                name="time"
                type="time"
                step={900}
                defaultValue="07:00"
                min={`${String(h0).padStart(2, "0")}:00`}
                max={`${String(h1).padStart(2, "0")}:00`}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-h`}>{labels.duration}</Label>
              <Input
                id={`${id}-h`}
                name="hours"
                inputMode="decimal"
                defaultValue={String(
                  Math.min(job?.hoursPlanned ?? 4, 8)
                ).replace(".", ",")}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {labels.cancel}
            </Button>
            <Button type="submit">{labels.save}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
