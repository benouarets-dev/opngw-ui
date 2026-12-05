"use client"

import {
  AlarmClockIcon,
  CheckIcon,
  ChevronRightIcon,
  MailIcon,
  PhoneIcon,
  PlayIcon,
  SkipForwardIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  type CrmObjectType,
  type CrmTask,
  daysBetween,
  fill,
  formatDate,
  formatTime,
  mergeLabels,
  PRIORITY_LABELS,
  TASK_TYPE_LABELS,
  TASK_TYPES,
  type TaskType,
} from "@/components/opngw/crm"
import {
  PriorityBadge,
  RecordAvatar,
  TaskTypeIcon,
} from "@/components/opngw/crm-badges"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The record a task belongs to, as the application resolves it. */
export interface TaskRelated {
  type: CrmObjectType
  name: string
  subtitle?: string
  email?: string
  phone?: string
}

export const DEFAULT_TASK_OUTCOMES: Record<TaskType, string[]> = {
  call: [
    "Connected",
    "Left voicemail",
    "No answer",
    "Wrong number",
    "Meeting booked",
  ],
  email: ["Sent", "Replied", "Not sent"],
  linkedin: ["Connected", "Message sent", "No profile"],
  meeting: ["Held", "No-show", "Rescheduled"],
  todo: ["Done", "Not needed"],
}

/** The texts of the task queue. */
export interface CrmTasksLabels {
  types: Record<TaskType, string>
  priorities: typeof PRIORITY_LABELS
  overdue: string
  today: string
  upcoming: string
  completed: string
  all: string
  filter: string
  startQueue: string
  /** `{count}` tasks. */
  count: string
  /** `{name}`. */
  complete: string
  outcome: string
  note: string
  save: string
  snooze: string
  tomorrow: string
  nextWeek: string
  inHours: string
  empty: string
  focus: {
    title: string
    /** `{n}` of `{total}`. */
    progress: string
    exit: string
    skip: string
    call: string
    email: string
    doneHint: string
    finished: string
    finishedHint: string
    related: string
    due: string
  }
  /** `{days}` days overdue. */
  daysOverdue: string
}

export const CRM_TASKS_LABELS: CrmTasksLabels = {
  types: TASK_TYPE_LABELS,
  priorities: PRIORITY_LABELS,
  overdue: "Overdue",
  today: "Due today",
  upcoming: "Upcoming",
  completed: "Completed",
  all: "All",
  filter: "Task type",
  startQueue: "Start queue",
  count: "{count} tasks",
  complete: "Complete {name}",
  outcome: "Outcome",
  note: "Note (optional)",
  save: "Complete task",
  snooze: "Reschedule",
  tomorrow: "Tomorrow 9:00",
  nextWeek: "Next Monday 9:00",
  inHours: "In 2 hours",
  empty: "Nothing to do. Nice.",
  focus: {
    title: "Task queue",
    progress: "{n} of {total}",
    exit: "Exit queue",
    skip: "Skip",
    call: "Call",
    email: "Email",
    doneHint: "Pick an outcome to complete the task and go to the next.",
    finished: "Queue done",
    finishedHint: "Every task in this queue is handled.",
    related: "Related to",
    due: "Due",
  },
  daysOverdue: "{days} d overdue",
}

type Bucket = "overdue" | "today" | "upcoming" | "completed"

function bucketOf(task: CrmTask, now: string): Bucket {
  if (task.done) return "completed"
  const days = daysBetween(now.slice(0, 10), task.due.slice(0, 10))
  if (days < 0) return "overdue"
  if (days === 0) return "today"
  return "upcoming"
}

function addDays(now: string, days: number, hour = 9) {
  const d = new Date(`${now.slice(0, 10)}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  d.setUTCHours(hour)
  return d.toISOString().replace(".000", "")
}

/**
 * A sales task queue (HubSpot tasks / Pipedrive activities): overdue, due today and upcoming
 * tasks with type icon, related record, due time and priority; type filter chips, snoozing, and
 * completion with an outcome (connected, left voicemail …) and a note. "Start queue" opens a
 * focus mode that walks through the tasks one at a time with the related record, quick call and
 * email actions, outcome buttons and skip.
 *
 * Variants: `density` default or compact; `groupBy` due (sections) or none; `showCompleted`;
 * `defaultFocus` opens the queue right away.
 */
export function CrmTasks({
  tasks,
  now,
  related,
  outcomes = DEFAULT_TASK_OUTCOMES,
  onComplete,
  onReschedule,
  onOpen,
  onCall,
  onEmail,
  groupBy = "due",
  showCompleted = false,
  density = "default",
  defaultFocus = false,
  locale = "en-US",
  timeZone = "UTC",
  labels: custom,
  className,
}: {
  tasks: CrmTask[]
  /** ISO date-time of now. */
  now: string
  /** Resolves the task's contact / company / deal. */
  related?: (task: CrmTask) => TaskRelated | undefined
  outcomes?: Record<TaskType, string[]>
  onComplete?: (id: string, outcome: string, note?: string) => void
  onReschedule?: (id: string, due: string) => void
  onOpen?: (id: string) => void
  onCall?: (task: CrmTask) => void
  onEmail?: (task: CrmTask) => void
  groupBy?: "due" | "none"
  showCompleted?: boolean
  density?: "default" | "compact"
  defaultFocus?: boolean
  locale?: string
  timeZone?: string
  labels?: Partial<CrmTasksLabels>
  className?: string
}) {
  const labels = mergeLabels(CRM_TASKS_LABELS, custom)
  const [types, setTypes] = React.useState<Set<TaskType>>(new Set())
  const [focus, setFocus] = React.useState(defaultFocus)
  const visible = tasks
    .filter(
      (t) =>
        (showCompleted || !t.done) && (types.size === 0 || types.has(t.type))
    )
    .sort((a, b) => a.due.localeCompare(b.due))
  const open = visible.filter((t) => !t.done)
  const buckets: Bucket[] = showCompleted
    ? ["overdue", "today", "upcoming", "completed"]
    : ["overdue", "today", "upcoming"]

  if (focus) {
    return (
      <FocusQueue
        tasks={open.filter((t) => bucketOf(t, now) !== "upcoming")}
        now={now}
        related={related}
        outcomes={outcomes}
        onComplete={onComplete}
        onCall={onCall}
        onEmail={onEmail}
        onExit={() => setFocus(false)}
        locale={locale}
        timeZone={timeZone}
        labels={labels}
        className={className}
      />
    )
  }

  const row = (task: CrmTask) => (
    <TaskRow
      key={task.id}
      task={task}
      now={now}
      related={related?.(task)}
      outcomes={outcomes[task.type]}
      onComplete={onComplete}
      onReschedule={onReschedule}
      onOpen={onOpen}
      density={density}
      locale={locale}
      timeZone={timeZone}
      labels={labels}
    />
  )

  return (
    <section
      data-slot="crm-tasks"
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <div
          role="group"
          aria-label={labels.filter}
          className="flex flex-wrap gap-1.5"
        >
          <Chip pressed={types.size === 0} onClick={() => setTypes(new Set())}>
            {labels.all}
          </Chip>
          {TASK_TYPES.map((t) => (
            <Chip
              key={t}
              pressed={types.has(t)}
              onClick={() =>
                setTypes((s) => {
                  const next = new Set(s)
                  if (next.has(t)) next.delete(t)
                  else next.add(t)
                  return next
                })
              }
            >
              {labels.types[t]}
              <span className="tabular-nums opacity-70">
                {tasks.filter((x) => x.type === t && !x.done).length}
              </span>
            </Chip>
          ))}
        </div>
        {onComplete && (
          <Button
            size="sm"
            className="ml-auto"
            onClick={() => setFocus(true)}
            disabled={open.length === 0}
          >
            <PlayIcon />
            {labels.startQueue}
          </Button>
        )}
      </div>
      {visible.length === 0 && (
        <p className="rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      )}
      {groupBy === "due"
        ? buckets.map((b) => {
            const list = visible.filter((t) => bucketOf(t, now) === b)
            if (!list.length) return null
            return (
              <section key={b} aria-label={labels[b]} className="flex flex-col">
                <h3
                  className={cn(
                    "flex items-center gap-2 px-1 pb-1 text-xs font-semibold tracking-wide uppercase",
                    b === "overdue"
                      ? "text-destructive"
                      : "text-muted-foreground"
                  )}
                >
                  {labels[b]}
                  <span className="rounded-full bg-muted px-1.5 font-normal tabular-nums">
                    {list.length}
                  </span>
                </h3>
                <ul className="divide-y rounded-xl border bg-card">
                  {list.map(row)}
                </ul>
              </section>
            )
          })
        : visible.length > 0 && (
            <ul className="divide-y rounded-xl border bg-card">
              {visible.map(row)}
            </ul>
          )}
    </section>
  )
}

function Chip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        pressed
          ? "border-primary bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-muted"
      )}
    >
      {children}
    </button>
  )
}

function TaskRow({
  task,
  now,
  related,
  outcomes,
  onComplete,
  onReschedule,
  onOpen,
  density,
  locale,
  timeZone,
  labels,
}: {
  task: CrmTask
  now: string
  related?: TaskRelated
  outcomes: string[]
  onComplete?: (id: string, outcome: string, note?: string) => void
  onReschedule?: (id: string, due: string) => void
  onOpen?: (id: string) => void
  density: "default" | "compact"
  locale: string
  timeZone: string
  labels: CrmTasksLabels
}) {
  const [completing, setCompleting] = React.useState(false)
  const bucket = bucketOf(task, now)
  const overdue = daysBetween(task.due.slice(0, 10), now.slice(0, 10))
  return (
    <li
      className={cn(
        "flex items-center gap-3 px-3",
        density === "compact" ? "py-1.5" : "py-2.5"
      )}
    >
      {onComplete && !task.done ? (
        <Popover open={completing} onOpenChange={setCompleting}>
          <PopoverTrigger
            render={
              <button
                type="button"
                aria-label={fill(labels.complete, { name: task.title })}
                className="inline-flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-muted-foreground/40 outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            }
          />
          <PopoverContent align="start" className="w-72">
            <CompleteForm
              outcomes={outcomes}
              labels={labels}
              onSubmit={(o, n) => {
                onComplete(task.id, o, n)
                setCompleting(false)
              }}
            />
          </PopoverContent>
        </Popover>
      ) : (
        <Checkbox
          checked={!!task.done}
          disabled
          aria-label={task.title}
          className="rounded-full"
        />
      )}
      <TaskTypeIcon type={task.type} labels={labels.types} />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          {onOpen ? (
            <button
              type="button"
              className={cn(
                "truncate text-left text-sm font-medium hover:underline",
                task.done && "text-muted-foreground line-through"
              )}
              onClick={() => onOpen(task.id)}
            >
              {task.title}
            </button>
          ) : (
            <span
              className={cn(
                "truncate text-sm font-medium",
                task.done && "text-muted-foreground line-through"
              )}
            >
              {task.title}
            </span>
          )}
          {task.priority === "high" && density === "default" && (
            <PriorityBadge priority="high" labels={labels.priorities} />
          )}
        </div>
        {related && density === "default" && (
          <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <RecordAvatar
              type={related.type}
              name={related.name}
              email={related.email}
              size="xs"
            />
            <span className="truncate">
              {[related.name, related.subtitle].filter(Boolean).join(" · ")}
            </span>
          </div>
        )}
        {task.done && task.outcome && (
          <p className="text-xs text-success">{task.outcome}</p>
        )}
      </div>
      <time
        dateTime={task.due}
        className={cn(
          "shrink-0 text-xs tabular-nums",
          bucket === "overdue"
            ? "font-medium text-destructive"
            : "text-muted-foreground"
        )}
      >
        {bucket === "today"
          ? formatTime(task.due, locale, timeZone)
          : bucket === "overdue"
            ? fill(labels.daysOverdue, { days: overdue })
            : `${formatDate(task.due, locale, { weekday: "short", day: "numeric", month: "short" })} ${formatTime(task.due, locale, timeZone)}`}
      </time>
      {onReschedule && !task.done && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={labels.snooze}
                title={labels.snooze}
              />
            }
          >
            <AlarmClockIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            <DropdownMenuItem
              onClick={() =>
                onReschedule(
                  task.id,
                  new Date(Date.parse(now) + 2 * 3600_000)
                    .toISOString()
                    .replace(".000", "")
                )
              }
            >
              {labels.inHours}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onReschedule(task.id, addDays(now, 1))}
            >
              {labels.tomorrow}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                const dow = new Date(
                  `${now.slice(0, 10)}T00:00:00Z`
                ).getUTCDay()
                onReschedule(task.id, addDays(now, (8 - dow) % 7 || 7))
              }}
            >
              {labels.nextWeek}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </li>
  )
}

function CompleteForm({
  outcomes,
  labels,
  onSubmit,
  layout = "list",
}: {
  outcomes: string[]
  labels: CrmTasksLabels
  onSubmit: (outcome: string, note?: string) => void
  layout?: "list" | "buttons"
}) {
  const [outcome, setOutcome] = React.useState(outcomes[0] ?? "")
  const [note, setNote] = React.useState("")
  if (layout === "buttons") {
    return (
      <div className="flex flex-col gap-3">
        <Textarea
          aria-label={labels.note}
          placeholder={labels.note}
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={labels.outcome}
        >
          {outcomes.map((o) => (
            <Button
              key={o}
              variant="outline"
              onClick={() => onSubmit(o, note.trim() || undefined)}
            >
              <CheckIcon />
              {o}
            </Button>
          ))}
        </div>
      </div>
    )
  }
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(outcome, note.trim() || undefined)
      }}
    >
      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1 text-xs font-semibold">{labels.outcome}</legend>
        {outcomes.map((o) => (
          <label
            key={o}
            className="flex items-center gap-2 rounded-md px-1.5 py-1 text-sm has-checked:bg-muted"
          >
            <input
              type="radio"
              name="task-outcome"
              value={o}
              checked={outcome === o}
              onChange={() => setOutcome(o)}
              className="accent-primary"
            />
            {o}
          </label>
        ))}
      </fieldset>
      <Textarea
        aria-label={labels.note}
        placeholder={labels.note}
        rows={2}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <Button type="submit" size="sm">
        <CheckIcon />
        {labels.save}
      </Button>
    </form>
  )
}

/** Moves focus into a new task card when it mounts. */
function focusFirstButton(el: HTMLElement | null) {
  el?.querySelector<HTMLElement>("button")?.focus()
}

function FocusQueue({
  tasks,
  now,
  related,
  outcomes,
  onComplete,
  onCall,
  onEmail,
  onExit,
  locale,
  timeZone,
  labels,
  className,
}: {
  tasks: CrmTask[]
  now: string
  related?: (task: CrmTask) => TaskRelated | undefined
  outcomes: Record<TaskType, string[]>
  onComplete?: (id: string, outcome: string, note?: string) => void
  onCall?: (task: CrmTask) => void
  onEmail?: (task: CrmTask) => void
  onExit: () => void
  locale: string
  timeZone: string
  labels: CrmTasksLabels
  className?: string
}) {
  // The queue is fixed when it starts, so completed tasks do not shift the position.
  const [queue] = React.useState(() => tasks.map((t) => t.id))
  const [index, setIndex] = React.useState(0)
  const [handled, setHandled] = React.useState<Set<string>>(new Set())
  const f = labels.focus
  const task = tasks.find((t) => t.id === queue[index]) ?? null
  const rel = task ? related?.(task) : undefined

  function next(done?: string) {
    if (done) setHandled((s) => new Set(s).add(done))
    setIndex((i) => i + 1)
  }

  return (
    <section
      data-slot="crm-tasks-focus"
      aria-label={f.title}
      className={cn(
        "@container flex min-w-0 flex-col gap-4 rounded-2xl border bg-card p-4 sm:p-6",
        className
      )}
      onKeyDown={(e) => {
        if (e.key === "Escape") onExit()
      }}
    >
      <header className="flex items-center gap-3">
        <h2 className="text-base font-semibold">{f.title}</h2>
        <span
          className="text-sm text-muted-foreground tabular-nums"
          aria-live="polite"
        >
          {fill(f.progress, {
            n: Math.min(index + 1, queue.length),
            total: queue.length,
          })}
        </span>
        <div
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
          aria-hidden
        >
          <div
            className="h-full bg-primary transition-[width]"
            style={{
              width: `${(Math.min(index, queue.length) / Math.max(1, queue.length)) * 100}%`,
            }}
          />
        </div>
        <Button variant="ghost" size="sm" onClick={onExit}>
          <XIcon />
          {f.exit}
        </Button>
      </header>
      {!task ? (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckIcon className="size-6" />
          </span>
          <p className="text-lg font-semibold">{f.finished}</p>
          <p className="text-sm text-muted-foreground">
            {f.finishedHint} ({handled.size}/{queue.length})
          </p>
          <Button onClick={onExit} className="mt-2">
            {f.exit}
          </Button>
        </div>
      ) : (
        <div
          key={task.id}
          className="grid grid-cols-[minmax(0,1fr)] gap-6 @2xl:grid-cols-[minmax(0,1fr)_18rem]"
          ref={focusFirstButton}
        >
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <TaskTypeIcon
                type={task.type}
                labels={labels.types}
                className="size-9 [&_svg]:size-5"
              />
              <div className="min-w-0">
                <p className="text-xl font-semibold">{task.title}</p>
                <p
                  className={cn(
                    "text-sm",
                    bucketOf(task, now) === "overdue"
                      ? "text-destructive"
                      : "text-muted-foreground"
                  )}
                >
                  {f.due}:{" "}
                  {formatDate(task.due, locale, {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  })}{" "}
                  {formatTime(task.due, locale, timeZone)}
                </p>
              </div>
            </div>
            {task.notes && (
              <p className="rounded-lg bg-muted/50 p-3 text-sm whitespace-pre-wrap">
                {task.notes}
              </p>
            )}
            {onComplete && (
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">{f.doneHint}</p>
                <CompleteForm
                  key={task.id}
                  layout="buttons"
                  outcomes={outcomes[task.type]}
                  labels={labels}
                  onSubmit={(o, n) => {
                    onComplete(task.id, o, n)
                    next(task.id)
                  }}
                />
              </div>
            )}
            <div className="flex gap-2 border-t pt-3">
              <Button variant="ghost" onClick={() => next()}>
                <SkipForwardIcon />
                {f.skip}
              </Button>
            </div>
          </div>
          {rel && (
            <aside className="flex flex-col gap-3 rounded-xl border p-4">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {f.related}
              </p>
              <div className="flex items-center gap-3">
                <RecordAvatar
                  type={rel.type}
                  name={rel.name}
                  email={rel.email}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="truncate font-medium">{rel.name}</p>
                  {rel.subtitle && (
                    <p className="truncate text-sm text-muted-foreground">
                      {rel.subtitle}
                    </p>
                  )}
                </div>
              </div>
              {rel.email && <p className="truncate text-sm">{rel.email}</p>}
              {rel.phone && <p className="text-sm tabular-nums">{rel.phone}</p>}
              <div className="flex gap-2">
                {onCall && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onCall(task)}
                  >
                    <PhoneIcon />
                    {f.call}
                  </Button>
                )}
                {onEmail && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onEmail(task)}
                  >
                    <MailIcon />
                    {f.email}
                  </Button>
                )}
              </div>
              {index + 1 < queue.length && (
                <p className="mt-auto flex items-center gap-1 text-xs text-muted-foreground">
                  <ChevronRightIcon className="size-3" />
                  {tasks.find((t) => t.id === queue[index + 1])?.title}
                </p>
              )}
            </aside>
          )}
        </div>
      )}
    </section>
  )
}
