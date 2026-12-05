"use client"

import {
  ArrowDownIcon,
  ArrowUpIcon,
  BracesIcon,
  CheckSquareIcon,
  ChevronDownIcon,
  EyeIcon,
  HourglassIcon,
  MailIcon,
  NetworkIcon,
  PauseIcon,
  PencilIcon,
  PhoneIcon,
  PlayIcon,
  PlusIcon,
  SplitIcon,
  Trash2Icon,
  UserPlusIcon,
} from "lucide-react"
import * as React from "react"

import {
  fill,
  formatDate,
  formatPercent,
  mergeLabels,
} from "@/components/opngw/crm"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------------------------------------
 * Model
 * ---------------------------------------------------------------------------------------------- */

export type SequenceStepType =
  "email" | "wait" | "task" | "linkedin" | "call" | "condition"

export const SEQUENCE_STEP_TYPES: SequenceStepType[] = [
  "email",
  "wait",
  "call",
  "linkedin",
  "task",
  "condition",
]

/** Per-step delivery stats. */
export interface StepStats {
  sent: number
  opened?: number
  clicked?: number
  replied?: number
  bounced?: number
  /** Tasks: completed. */
  completed?: number
}

/** A step of a sequence; a condition step has a yes and a no branch. */
export interface SequenceStep {
  id: string
  type: SequenceStepType
  /** Wait steps: days to wait. */
  days?: number
  /** Emails: reply in the same thread as the previous email. */
  thread?: boolean
  subject?: string
  body?: string
  templateId?: string
  /** Tasks, calls, LinkedIn: what to do. */
  title?: string
  condition?: { event: "opened" | "clicked" | "replied"; withinDays: number }
  branches?: { yes: SequenceStep[]; no: SequenceStep[] }
  stats?: StepStats
}

/** An email template to start a step from. */
export interface SequenceTemplate {
  id: string
  name: string
  subject: string
  body: string
}

/** A variable that can be merged into emails. */
export interface SequenceVariable {
  key: string
  label: string
  /** The value used in the preview. */
  sample: string
}

export const DEFAULT_SEQUENCE_VARIABLES: SequenceVariable[] = [
  { key: "first_name", label: "First name", sample: "Maya" },
  { key: "last_name", label: "Last name", sample: "Lindqvist" },
  { key: "company", label: "Company", sample: "Northwind Analytics" },
  { key: "title", label: "Job title", sample: "VP Engineering" },
  { key: "sender_name", label: "Sender name", sample: "Avery Holt" },
  {
    key: "meeting_link",
    label: "Meeting link",
    sample: "https://meet.lumen.example/avery",
  },
]

export type EnrollmentStatus =
  "active" | "paused" | "finished" | "replied" | "bounced" | "unsubscribed"

/** A person enrolled in a sequence. */
export interface SequenceEnrollment {
  id: string
  name: string
  email: string
  company?: string
  status: EnrollmentStatus
  /** Index of the current top-level step (0-based). */
  step: number
  enrolledAt: string
  nextAt?: string
  ownerId?: string
}

export type SequenceStatus = "active" | "paused" | "draft"

/** Replaces `{{key}}` with the variables' sample values; unknown ones stay. */
export function renderTemplate(text: string, variables: SequenceVariable[]) {
  return text.replace(
    /\{\{\s*(\w+)\s*\}\}/g,
    (m, key: string) => variables.find((v) => v.key === key)?.sample ?? m
  )
}

/** The variables used in a text that are not defined. */
export function unknownVariables(text: string, variables: SequenceVariable[]) {
  return [...text.matchAll(/\{\{\s*(\w+)\s*\}\}/g)]
    .map((m) => m[1]!)
    .filter((k) => !variables.some((v) => v.key === k))
}

function mapSteps(
  steps: SequenceStep[],
  fn: (s: SequenceStep) => SequenceStep | null
): SequenceStep[] {
  return steps.flatMap((s) => {
    const next = fn(s)
    if (!next) return []
    return [
      next.branches
        ? {
            ...next,
            branches: {
              yes: mapSteps(next.branches.yes, fn),
              no: mapSteps(next.branches.no, fn),
            },
          }
        : next,
    ]
  })
}

function insertAfter(
  steps: SequenceStep[],
  afterId: string | null,
  step: SequenceStep,
  branch?: { parent: string; side: "yes" | "no" }
): SequenceStep[] {
  if (branch) {
    return mapSteps(steps, (s) =>
      s.id === branch.parent && s.branches
        ? {
            ...s,
            branches: {
              ...s.branches,
              [branch.side]:
                afterId === null
                  ? [step, ...s.branches[branch.side]]
                  : insertAfter(s.branches[branch.side], afterId, step),
            },
          }
        : s
    )
  }
  if (afterId === null) return [step, ...steps]
  const i = steps.findIndex((s) => s.id === afterId)
  if (i >= 0) return [...steps.slice(0, i + 1), step, ...steps.slice(i + 1)]
  return steps.map((s) =>
    s.branches
      ? {
          ...s,
          branches: {
            yes: insertAfter(s.branches.yes, afterId, step),
            no: insertAfter(s.branches.no, afterId, step),
          },
        }
      : s
  )
}

function moveStep(
  steps: SequenceStep[],
  id: string,
  delta: number
): SequenceStep[] {
  const i = steps.findIndex((s) => s.id === id)
  if (i >= 0) {
    const j = i + delta
    if (j < 0 || j >= steps.length) return steps
    const next = [...steps]
    ;[next[i], next[j]] = [next[j]!, next[i]!]
    return next
  }
  return steps.map((s) =>
    s.branches
      ? {
          ...s,
          branches: {
            yes: moveStep(s.branches.yes, id, delta),
            no: moveStep(s.branches.no, id, delta),
          },
        }
      : s
  )
}

/* ------------------------------------------------------------------------------------------------
 * Labels
 * ---------------------------------------------------------------------------------------------- */

/** The texts of the sequence builder. */
export interface EmailSequenceLabels {
  types: Record<SequenceStepType, string>
  statuses: Record<SequenceStatus, string>
  enrollmentStatuses: Record<EnrollmentStatus, string>
  steps: string
  enrollments: string
  pause: string
  resume: string
  activate: string
  enrolled: string
  active: string
  openRate: string
  replyRate: string
  /** `{n}`. */
  step: string
  /** `{days}`. */
  waitDays: string
  day: string
  /** `{days}`: day of the sequence. */
  onDay: string
  sameThread: string
  newThread: string
  addStep: string
  /** `{n}`. */
  insertAfter: string
  edit: string
  done: string
  remove: string
  moveUp: string
  moveDown: string
  subject: string
  body: string
  title: string
  days: string
  template: string
  noTemplate: string
  variables: string
  /** `{name}`. */
  insertVariable: string
  preview: string
  editMode: string
  /** `{vars}`. */
  unknown: string
  ifEvent: string
  events: { opened: string; clicked: string; replied: string }
  /** `{event}` within `{days}` days. */
  conditionText: string
  yes: string
  no: string
  sent: string
  opened: string
  clicked: string
  replied: string
  bounced: string
  completed: string
  enroll: string
  /** `{count}` selected. */
  selected: string
  pauseSelected: string
  resumeSelected: string
  unenroll: string
  contact: string
  status: string
  currentStep: string
  nextStep: string
  enrolledOn: string
  selectAll: string
  /** `{name}`. */
  select: string
  emptySteps: string
  emptyEnrollments: string
  finished: string
}

export const EMAIL_SEQUENCE_LABELS: EmailSequenceLabels = {
  types: {
    email: "Automated email",
    wait: "Wait",
    task: "Task",
    linkedin: "LinkedIn task",
    call: "Call task",
    condition: "Condition",
  },
  statuses: { active: "Active", paused: "Paused", draft: "Draft" },
  enrollmentStatuses: {
    active: "Active",
    paused: "Paused",
    finished: "Finished",
    replied: "Replied",
    bounced: "Bounced",
    unsubscribed: "Unsubscribed",
  },
  steps: "Steps",
  enrollments: "Enrollments",
  pause: "Pause sequence",
  resume: "Resume sequence",
  activate: "Activate",
  enrolled: "Enrolled",
  active: "Active",
  openRate: "Open rate",
  replyRate: "Reply rate",
  step: "Step {n}",
  waitDays: "Wait {days} days",
  day: "day",
  onDay: "Day {days}",
  sameThread: "Reply in the same thread",
  newThread: "New thread",
  addStep: "Add step",
  insertAfter: "Insert a step after step {n}",
  edit: "Edit",
  done: "Done",
  remove: "Remove step",
  moveUp: "Move up",
  moveDown: "Move down",
  subject: "Subject",
  body: "Email body",
  title: "Task",
  days: "Days",
  template: "Template",
  noTemplate: "No template",
  variables: "Variables",
  insertVariable: "Insert {name}",
  preview: "Preview",
  editMode: "Edit",
  unknown: "Unknown variables: {vars}",
  ifEvent: "If the contact",
  events: {
    opened: "opened the last email",
    clicked: "clicked a link",
    replied: "replied",
  },
  conditionText: "If {event} within {days} days",
  yes: "Yes",
  no: "No",
  sent: "Sent",
  opened: "Opened",
  clicked: "Clicked",
  replied: "Replied",
  bounced: "Bounced",
  completed: "Completed",
  enroll: "Enroll contacts",
  selected: "{count} selected",
  pauseSelected: "Pause",
  resumeSelected: "Resume",
  unenroll: "Unenroll",
  contact: "Contact",
  status: "Status",
  currentStep: "Step",
  nextStep: "Next step",
  enrolledOn: "Enrolled",
  selectAll: "Select all enrollments",
  select: "Select {name}",
  emptySteps: "No steps yet. Add the first email.",
  emptyEnrollments: "Nobody is enrolled yet.",
  finished: "Finished",
}

const ENROLLMENT_TONES: Record<EnrollmentStatus, string> = {
  active: "bg-info/10 text-info",
  paused: "bg-warning/10 text-warning",
  finished: "bg-muted text-muted-foreground",
  replied: "bg-success/10 text-success",
  bounced: "bg-destructive/10 text-destructive",
  unsubscribed: "bg-destructive/10 text-destructive",
}

const STATUS_TONES: Record<SequenceStatus, string> = {
  active: "bg-success/10 text-success",
  paused: "bg-warning/10 text-warning",
  draft: "bg-muted text-muted-foreground",
}

const STEP_ICONS: Record<SequenceStepType, React.ElementType> = {
  email: MailIcon,
  wait: HourglassIcon,
  task: CheckSquareIcon,
  linkedin: NetworkIcon,
  call: PhoneIcon,
  condition: SplitIcon,
}

let seq = 0
const newId = () => `step-${Date.now().toString(36)}-${++seq}`

/* ------------------------------------------------------------------------------------------------
 * Builder
 * ---------------------------------------------------------------------------------------------- */

interface Ctx {
  labels: EmailSequenceLabels
  templates: SequenceTemplate[]
  variables: SequenceVariable[]
  readOnly: boolean
  editing: string | null
  setEditing: (id: string | null) => void
  update: (id: string, patch: Partial<SequenceStep>) => void
  remove: (id: string) => void
  move: (id: string, delta: number) => void
  insert: (
    afterId: string | null,
    type: SequenceStepType,
    branch?: { parent: string; side: "yes" | "no" }
  ) => void
  locale: string
  showStats: boolean
}

/**
 * A sales sequence (HubSpot Sequences / Outreach / Apollo cadence): automated emails, waits,
 * call, LinkedIn and to-do tasks, and condition branches ("if replied within 3 days") in a
 * vertical flow, with the day each step runs on, templates, `{{first_name}}`-style variables with
 * a live preview, per-step stats (sent, opened, clicked, replied), the enrollment list with bulk
 * pause / resume / unenroll, and pause / resume of the whole sequence.
 *
 * Steps go to `onStepsChange` on every edit. Variants: `view` "full" (tabs), "steps" or
 * "enrollments"; `readOnly`; `showStats`.
 */
export function EmailSequence({
  name,
  status,
  onStatusChange,
  steps,
  onStepsChange,
  enrollments = [],
  onEnrollmentAction,
  onEnroll,
  templates = [],
  variables = DEFAULT_SEQUENCE_VARIABLES,
  view = "full",
  readOnly = false,
  showStats = true,
  locale = "en-US",
  labels: custom,
  className,
}: {
  name: string
  status: SequenceStatus
  onStatusChange?: (status: SequenceStatus) => void
  steps: SequenceStep[]
  onStepsChange?: (steps: SequenceStep[]) => void
  enrollments?: SequenceEnrollment[]
  onEnrollmentAction?: (
    ids: string[],
    action: "pause" | "resume" | "unenroll"
  ) => void
  onEnroll?: () => void
  templates?: SequenceTemplate[]
  variables?: SequenceVariable[]
  view?: "full" | "steps" | "enrollments"
  readOnly?: boolean
  showStats?: boolean
  locale?: string
  labels?: Partial<EmailSequenceLabels>
  className?: string
}) {
  const labels = mergeLabels(EMAIL_SEQUENCE_LABELS, custom)
  const [tab, setTab] = React.useState<"steps" | "enrollments">(
    view === "enrollments" ? "enrollments" : "steps"
  )
  const [editing, setEditing] = React.useState<string | null>(null)
  const editable = !readOnly && !!onStepsChange

  const change = (next: SequenceStep[]) => onStepsChange?.(next)
  const ctx: Ctx = {
    labels,
    templates,
    variables,
    readOnly: !editable,
    editing,
    setEditing,
    update: (id, patch) =>
      change(mapSteps(steps, (s) => (s.id === id ? { ...s, ...patch } : s))),
    remove: (id) => change(mapSteps(steps, (s) => (s.id === id ? null : s))),
    move: (id, delta) => change(moveStep(steps, id, delta)),
    insert: (afterId, type, branch) => {
      const step: SequenceStep = {
        id: newId(),
        type,
        ...(type === "wait" ? { days: 2 } : {}),
        ...(type === "email"
          ? { subject: "", body: "Hi {{first_name}},\n\n", thread: true }
          : {}),
        ...(type === "call" || type === "linkedin" || type === "task"
          ? { title: labels.types[type] }
          : {}),
        ...(type === "condition"
          ? {
              condition: { event: "replied" as const, withinDays: 3 },
              branches: { yes: [], no: [] },
            }
          : {}),
      }
      change(insertAfter(steps, afterId, step, branch))
      if (type !== "wait") setEditing(step.id)
    },
    locale,
    showStats,
  }

  const emails = collect(steps).filter((s) => s.type === "email")
  const sent = emails.reduce((n, s) => n + (s.stats?.sent ?? 0), 0)
  const opened = emails.reduce((n, s) => n + (s.stats?.opened ?? 0), 0)
  const replied = emails.reduce((n, s) => n + (s.stats?.replied ?? 0), 0)

  return (
    <section
      data-slot="email-sequence"
      className={cn("flex flex-col gap-4", className)}
    >
      <header className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold">{name}</h2>
        <span
          className={cn(
            "inline-flex h-5 items-center rounded-full px-2 text-xs font-medium",
            STATUS_TONES[status]
          )}
        >
          {labels.statuses[status]}
        </span>
        {onStatusChange && (
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              onStatusChange(status === "active" ? "paused" : "active")
            }
          >
            {status === "active" ? <PauseIcon /> : <PlayIcon />}
            {status === "active"
              ? labels.pause
              : status === "draft"
                ? labels.activate
                : labels.resume}
          </Button>
        )}
        {onEnroll && (
          <Button size="sm" onClick={onEnroll}>
            <UserPlusIcon />
            {labels.enroll}
          </Button>
        )}
        {showStats && (
          <dl className="flex w-full flex-wrap gap-x-8 gap-y-2 rounded-xl border bg-card px-4 py-3 sm:w-auto sm:basis-full">
            <Stat label={labels.enrolled} value={String(enrollments.length)} />
            <Stat
              label={labels.active}
              value={String(
                enrollments.filter((e) => e.status === "active").length
              )}
            />
            <Stat
              label={labels.openRate}
              value={formatPercent(sent ? opened / sent : 0, locale)}
            />
            <Stat
              label={labels.replyRate}
              value={formatPercent(sent ? replied / sent : 0, locale)}
            />
          </dl>
        )}
      </header>
      {view === "full" && (
        <UnderlineTabs value={tab} onValueChange={setTab}>
          <UnderlineTabsList>
            {(["steps", "enrollments"] as const).map((t) => (
              <UnderlineTabsTrigger
                key={t}
                value={t}
                count={
                  t === "steps" ? collect(steps).length : enrollments.length
                }
              >
                {labels[t]}
              </UnderlineTabsTrigger>
            ))}
          </UnderlineTabsList>
        </UnderlineTabs>
      )}
      {(view === "steps" || (view === "full" && tab === "steps")) && (
        <div className="flex flex-col items-stretch">
          {steps.length === 0 && (
            <p className="rounded-xl border border-dashed py-8 text-center text-sm text-muted-foreground">
              {labels.emptySteps}
            </p>
          )}
          {!ctx.readOnly && (
            <Inserter ctx={ctx} afterId={null} label={labels.addStep} />
          )}
          <StepList steps={steps} ctx={ctx} startDay={1} numbering={[]} />
        </div>
      )}
      {(view === "enrollments" ||
        (view === "full" && tab === "enrollments")) && (
        <Enrollments
          enrollments={enrollments}
          steps={steps}
          onAction={onEnrollmentAction}
          labels={labels}
          locale={locale}
        />
      )}
    </section>
  )
}

function collect(steps: SequenceStep[]): SequenceStep[] {
  return steps.flatMap((s) => [
    s,
    ...(s.branches
      ? [...collect(s.branches.yes), ...collect(s.branches.no)]
      : []),
  ])
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-lg font-semibold tabular-nums">{value}</dd>
    </div>
  )
}

function StepList({
  steps,
  ctx,
  startDay,
  numbering,
  branch,
}: {
  steps: SequenceStep[]
  ctx: Ctx
  startDay: number
  numbering: number[]
  branch?: { parent: string; side: "yes" | "no" }
}) {
  // The day each step runs on: waits push the following steps back.
  const days = steps.reduce<number[]>(
    (acc, s, i) => [...acc, acc[i]! + (s.type === "wait" ? (s.days ?? 0) : 0)],
    [startDay]
  )
  return (
    <ol className="flex flex-col">
      {branch && !ctx.readOnly && steps.length === 0 && (
        <li>
          <Inserter
            ctx={ctx}
            afterId={null}
            branch={branch}
            label={ctx.labels.addStep}
          />
        </li>
      )}
      {steps.map((step, i) => {
        const runsOn = days[i]!
        const day = days[i + 1]!
        // Waits are not numbered: they only delay the next step.
        const n = [
          ...numbering,
          steps.slice(0, i + 1).filter((x) => x.type !== "wait").length,
        ]
        return (
          <li key={step.id} className="flex flex-col items-stretch">
            <StepCard
              step={step}
              ctx={ctx}
              number={n.join(".")}
              day={runsOn}
              first={i === 0}
              last={i === steps.length - 1}
            />
            {step.type === "condition" && step.branches && (
              <div className="ml-6 grid gap-3 border-l-2 border-dashed pl-4 md:grid-cols-2">
                {(["yes", "no"] as const).map((side) => (
                  <div key={side} className="flex flex-col">
                    <span
                      className={cn(
                        "mt-2 w-fit rounded-full px-2 text-xs font-semibold",
                        side === "yes"
                          ? "bg-success/10 text-success"
                          : "bg-destructive/10 text-destructive"
                      )}
                    >
                      {ctx.labels[side]}
                    </span>
                    <StepList
                      steps={step.branches![side]}
                      ctx={ctx}
                      startDay={day}
                      numbering={[...n, side === "yes" ? 1 : 2]}
                      branch={{ parent: step.id, side }}
                    />
                  </div>
                ))}
              </div>
            )}
            {!ctx.readOnly && (
              <Inserter
                ctx={ctx}
                afterId={step.id}
                branch={branch}
                label={fill(ctx.labels.insertAfter, { n: n.join(".") })}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}

function Inserter({
  ctx,
  afterId,
  branch,
  label,
}: {
  ctx: Ctx
  afterId: string | null
  branch?: { parent: string; side: "yes" | "no" }
  label: string
}) {
  return (
    <div className="flex justify-center py-1">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={label}
              title={label}
              className="rounded-full border bg-background"
            />
          }
        >
          <PlusIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" className="min-w-44">
          {SEQUENCE_STEP_TYPES.filter(
            (t) => !(branch && t === "condition")
          ).map((t) => {
            const Icon = STEP_ICONS[t]
            return (
              <DropdownMenuItem
                key={t}
                onClick={() => ctx.insert(afterId, t, branch)}
              >
                <Icon />
                {ctx.labels.types[t]}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function StepCard({
  step,
  ctx,
  number,
  day,
  first,
  last,
}: {
  step: SequenceStep
  ctx: Ctx
  number: string
  day: number
  first: boolean
  last: boolean
}) {
  const { labels } = ctx
  const Icon = STEP_ICONS[step.type]
  const editing = ctx.editing === step.id
  if (step.type === "wait") {
    return (
      <div className="flex items-center justify-center gap-2 py-1 text-sm text-muted-foreground">
        <HourglassIcon className="size-4" />
        {ctx.readOnly ? (
          fill(labels.waitDays, { days: step.days ?? 0 })
        ) : (
          <label className="flex items-center gap-1.5">
            {labels.types.wait}
            <Input
              type="number"
              min={0}
              aria-label={labels.days}
              value={step.days ?? 0}
              onChange={(e) =>
                ctx.update(step.id, {
                  days: Math.max(0, Number(e.target.value)),
                })
              }
              className="h-7 w-16"
            />
            {labels.days.toLowerCase()}
          </label>
        )}
        {!ctx.readOnly && (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={labels.remove}
            onClick={() => ctx.remove(step.id)}
          >
            <Trash2Icon />
          </Button>
        )}
      </div>
    )
  }
  const stats = step.stats
  return (
    <article
      data-step={step.type}
      className={cn(
        "rounded-xl border bg-card",
        editing && "ring-2 ring-primary/40"
      )}
    >
      <header className="flex flex-wrap items-center gap-2 px-3 py-2">
        <span className="inline-flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary [&_svg]:size-4">
          <Icon />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">
            {fill(labels.step, { n: number })} ·{" "}
            {fill(labels.onDay, { days: day })}
          </p>
          <p className="truncate text-sm font-medium">
            {step.type === "email"
              ? step.subject ||
                (step.thread ? labels.sameThread : labels.types.email)
              : step.type === "condition" && step.condition
                ? fill(labels.conditionText, {
                    event: labels.events[step.condition.event],
                    days: step.condition.withinDays,
                  })
                : step.title || labels.types[step.type]}
          </p>
        </div>
        {ctx.showStats && stats && (
          <StepStatsView stats={stats} type={step.type} ctx={ctx} />
        )}
        {!ctx.readOnly && (
          <div className="flex items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={labels.moveUp}
              disabled={first}
              onClick={() => ctx.move(step.id, -1)}
            >
              <ArrowUpIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={labels.moveDown}
              disabled={last}
              onClick={() => ctx.move(step.id, 1)}
            >
              <ArrowDownIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={editing ? labels.done : labels.edit}
              aria-expanded={editing}
              onClick={() => ctx.setEditing(editing ? null : step.id)}
            >
              {editing ? (
                <ChevronDownIcon className="rotate-180" />
              ) : (
                <PencilIcon />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={labels.remove}
              onClick={() => ctx.remove(step.id)}
            >
              <Trash2Icon />
            </Button>
          </div>
        )}
      </header>
      {!editing && step.type === "email" && step.body && (
        <p className="line-clamp-2 border-t px-3 py-2 text-sm whitespace-pre-wrap text-muted-foreground">
          {renderTemplate(step.body, ctx.variables)}
        </p>
      )}
      {editing && <StepEditor step={step} ctx={ctx} />}
    </article>
  )
}

function StepStatsView({
  stats,
  type,
  ctx,
}: {
  stats: StepStats
  type: SequenceStepType
  ctx: Ctx
}) {
  const { labels, locale } = ctx
  const items =
    type === "email"
      ? [
          { label: labels.sent, value: String(stats.sent) },
          {
            label: labels.opened,
            value: formatPercent(
              stats.sent ? (stats.opened ?? 0) / stats.sent : 0,
              locale
            ),
            share: stats.sent ? (stats.opened ?? 0) / stats.sent : 0,
            color: "var(--chart-1)",
          },
          {
            label: labels.replied,
            value: formatPercent(
              stats.sent ? (stats.replied ?? 0) / stats.sent : 0,
              locale
            ),
            share: stats.sent ? (stats.replied ?? 0) / stats.sent : 0,
            color: "var(--chart-2)",
          },
        ]
      : [
          { label: labels.sent, value: String(stats.sent) },
          {
            label: labels.completed,
            value: formatPercent(
              stats.sent ? (stats.completed ?? 0) / stats.sent : 0,
              locale
            ),
            share: stats.sent ? (stats.completed ?? 0) / stats.sent : 0,
            color: "var(--chart-3)",
          },
        ]
  return (
    <dl className="flex gap-4 text-xs">
      {items.map((it) => (
        <div key={it.label} className="flex flex-col items-end">
          <dt className="text-muted-foreground">{it.label}</dt>
          <dd className="font-semibold tabular-nums">{it.value}</dd>
          {"share" in it && it.share !== undefined && (
            <span
              aria-hidden
              className="mt-0.5 h-1 w-12 overflow-hidden rounded-full bg-muted"
            >
              <span
                className="block h-full"
                style={{ width: `${it.share * 100}%`, background: it.color }}
              />
            </span>
          )}
        </div>
      ))}
    </dl>
  )
}

function StepEditor({ step, ctx }: { step: SequenceStep; ctx: Ctx }) {
  const { labels, variables, templates } = ctx
  const [preview, setPreview] = React.useState(false)
  const bodyRef = React.useRef<HTMLTextAreaElement | null>(null)
  const subjectRef = React.useRef<HTMLInputElement | null>(null)
  const lastField = React.useRef<"subject" | "body">("body")

  function insertVariable(key: string) {
    const token = `{{${key}}}`
    const field =
      lastField.current === "subject" ? subjectRef.current : bodyRef.current
    const prop = lastField.current
    const text = (prop === "subject" ? step.subject : step.body) ?? ""
    const start = field?.selectionStart ?? text.length
    const end = field?.selectionEnd ?? text.length
    const next = text.slice(0, start) + token + text.slice(end)
    ctx.update(step.id, { [prop]: next })
    requestAnimationFrame(() => {
      field?.focus()
      field?.setSelectionRange(start + token.length, start + token.length)
    })
  }

  if (step.type === "condition" && step.condition) {
    return (
      <div className="flex flex-wrap items-end gap-2 border-t px-3 py-3">
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          {labels.ifEvent}
          <NativeSelect
            size="sm"
            value={step.condition.event}
            onChange={(e) =>
              ctx.update(step.id, {
                condition: {
                  ...step.condition!,
                  event: e.target.value as "opened",
                },
              })
            }
          >
            {(["opened", "clicked", "replied"] as const).map((ev) => (
              <NativeSelectOption key={ev} value={ev}>
                {labels.events[ev]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          {labels.days}
          <Input
            type="number"
            min={1}
            value={step.condition.withinDays}
            onChange={(e) =>
              ctx.update(step.id, {
                condition: {
                  ...step.condition!,
                  withinDays: Number(e.target.value),
                },
              })
            }
            className="h-7 w-20"
          />
        </label>
      </div>
    )
  }
  if (step.type !== "email") {
    return (
      <div className="flex flex-col gap-2 border-t px-3 py-3">
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          {labels.title}
          <Input
            value={step.title ?? ""}
            onChange={(e) => ctx.update(step.id, { title: e.target.value })}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          {labels.body}
          <Textarea
            rows={2}
            value={step.body ?? ""}
            onChange={(e) => ctx.update(step.id, { body: e.target.value })}
          />
        </label>
      </div>
    )
  }
  const unknown = unknownVariables(
    `${step.subject ?? ""} ${step.body ?? ""}`,
    variables
  )
  return (
    <div className="flex flex-col gap-2 border-t px-3 py-3">
      <div className="flex flex-wrap items-center gap-2">
        {templates.length > 0 && (
          <NativeSelect
            size="sm"
            aria-label={labels.template}
            value={step.templateId ?? ""}
            onChange={(e) => {
              const t = templates.find((x) => x.id === e.target.value)
              ctx.update(
                step.id,
                t
                  ? { templateId: t.id, subject: t.subject, body: t.body }
                  : { templateId: undefined }
              )
            }}
          >
            <NativeSelectOption value="">
              {labels.noTemplate}
            </NativeSelectOption>
            {templates.map((t) => (
              <NativeSelectOption key={t.id} value={t.id}>
                {t.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        )}
        <label className="flex items-center gap-1.5 text-sm">
          <Checkbox
            checked={!!step.thread}
            onCheckedChange={(c) => ctx.update(step.id, { thread: c })}
          />
          {labels.sameThread}
        </label>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="outline" size="xs" className="ml-auto" />}
          >
            <BracesIcon />
            {labels.variables}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-52">
            {variables.map((v) => (
              <DropdownMenuItem
                key={v.key}
                onClick={() => insertVariable(v.key)}
                aria-label={fill(labels.insertVariable, { name: v.label })}
              >
                <span className="flex-1">{v.label}</span>
                <code className="text-xs text-muted-foreground">{`{{${v.key}}}`}</code>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          variant="ghost"
          size="xs"
          aria-pressed={preview}
          onClick={() => setPreview((p) => !p)}
        >
          {preview ? <PencilIcon /> : <EyeIcon />}
          {preview ? labels.editMode : labels.preview}
        </Button>
      </div>
      {preview ? (
        <div className="rounded-lg border bg-background p-3 text-sm">
          {!step.thread && (
            <p className="font-semibold">
              {renderTemplate(step.subject ?? "", variables)}
            </p>
          )}
          <p className="mt-1 whitespace-pre-wrap">
            {renderTemplate(step.body ?? "", variables)}
          </p>
        </div>
      ) : (
        <>
          {!step.thread && (
            <Input
              ref={subjectRef}
              aria-label={labels.subject}
              placeholder={labels.subject}
              value={step.subject ?? ""}
              onFocus={() => (lastField.current = "subject")}
              onChange={(e) => ctx.update(step.id, { subject: e.target.value })}
            />
          )}
          <Textarea
            ref={bodyRef}
            aria-label={labels.body}
            rows={6}
            value={step.body ?? ""}
            onFocus={() => (lastField.current = "body")}
            onChange={(e) => ctx.update(step.id, { body: e.target.value })}
            className="font-mono text-sm"
          />
        </>
      )}
      {unknown.length > 0 && (
        <p role="status" className="text-xs text-warning">
          {fill(labels.unknown, {
            vars: unknown.map((u) => `{{${u}}}`).join(", "),
          })}
        </p>
      )}
    </div>
  )
}

function Enrollments({
  enrollments,
  steps,
  onAction,
  labels,
  locale,
}: {
  enrollments: SequenceEnrollment[]
  steps: SequenceStep[]
  onAction?: (ids: string[], action: "pause" | "resume" | "unenroll") => void
  labels: EmailSequenceLabels
  locale: string
}) {
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const all =
    enrollments.length > 0 && enrollments.every((e) => selected.has(e.id))
  const ids = [...selected]
  const act = (action: "pause" | "resume" | "unenroll") => {
    onAction?.(ids, action)
    setSelected(new Set())
  }
  if (enrollments.length === 0)
    return (
      <p className="rounded-xl border border-dashed py-8 text-center text-sm text-muted-foreground">
        {labels.emptyEnrollments}
      </p>
    )
  return (
    <div className="flex flex-col gap-2">
      {selected.size > 0 && onAction && (
        <div className="flex items-center gap-2 rounded-lg border bg-muted/50 px-3 py-1.5 text-sm">
          <span className="font-medium">
            {fill(labels.selected, { count: selected.size })}
          </span>
          <Button size="xs" variant="outline" onClick={() => act("pause")}>
            <PauseIcon />
            {labels.pauseSelected}
          </Button>
          <Button size="xs" variant="outline" onClick={() => act("resume")}>
            <PlayIcon />
            {labels.resumeSelected}
          </Button>
          <Button
            size="xs"
            variant="destructive"
            onClick={() => act("unenroll")}
          >
            {labels.unenroll}
          </Button>
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b text-xs text-muted-foreground">
            <tr>
              <th className="w-10 px-3 py-2">
                <Checkbox
                  checked={all}
                  aria-label={labels.selectAll}
                  onCheckedChange={(c) =>
                    setSelected(
                      c ? new Set(enrollments.map((e) => e.id)) : new Set()
                    )
                  }
                />
              </th>
              <th scope="col" className="px-2 py-2 text-left font-medium">
                {labels.contact}
              </th>
              <th scope="col" className="px-2 py-2 text-left font-medium">
                {labels.status}
              </th>
              <th scope="col" className="px-2 py-2 text-left font-medium">
                {labels.currentStep}
              </th>
              <th scope="col" className="px-2 py-2 text-left font-medium">
                {labels.nextStep}
              </th>
              <th scope="col" className="px-2 py-2 text-left font-medium">
                {labels.enrolledOn}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {enrollments.map((e) => {
              const step = steps[e.step]
              return (
                <tr key={e.id}>
                  <td className="px-3 py-2">
                    <Checkbox
                      checked={selected.has(e.id)}
                      aria-label={fill(labels.select, { name: e.name })}
                      onCheckedChange={(c) =>
                        setSelected((s) => {
                          const next = new Set(s)
                          if (c) next.add(e.id)
                          else next.delete(e.id)
                          return next
                        })
                      }
                    />
                  </td>
                  <th scope="row" className="px-2 py-2 text-left font-normal">
                    <span className="block font-medium">{e.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {[e.email, e.company].filter(Boolean).join(" · ")}
                    </span>
                  </th>
                  <td className="px-2 py-2">
                    <span
                      className={cn(
                        "inline-flex h-5 items-center rounded-full px-2 text-xs font-medium",
                        ENROLLMENT_TONES[e.status]
                      )}
                    >
                      {labels.enrollmentStatuses[e.status]}
                    </span>
                  </td>
                  <td className="px-2 py-2 text-muted-foreground">
                    {e.status === "finished"
                      ? labels.finished
                      : `${fill(labels.step, { n: e.step + 1 })}${step ? ` · ${labels.types[step.type]}` : ""}`}
                  </td>
                  <td className="px-2 py-2 text-muted-foreground tabular-nums">
                    {e.nextAt && e.status === "active"
                      ? formatDate(e.nextAt, locale, {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "—"}
                  </td>
                  <td className="px-2 py-2 text-muted-foreground tabular-nums">
                    {formatDate(e.enrolledAt, locale)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
