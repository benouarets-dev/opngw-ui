"use client"

import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  CheckIcon,
  ClockIcon,
  EyeIcon,
  MessageSquareIcon,
  PinIcon,
  PinOffIcon,
} from "lucide-react"
import * as React from "react"

import {
  ACTIVITY_LABELS,
  ACTIVITY_TYPES,
  type ActivityType,
  byId,
  CALL_OUTCOME_LABELS,
  type CallOutcome,
  type CrmActivity,
  type CrmComment,
  type CrmUser,
  fill,
  formatDate,
  formatDuration,
  formatRelative,
  formatTime,
  mergeLabels,
  TASK_TYPE_LABELS,
  type TaskType,
} from "@/components/opngw/crm"
import { ActivityIcon, activityIcon } from "@/components/opngw/crm-badges"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The activity types the composer can log. */
export type ComposerType = "note" | "email" | "call" | "meeting" | "task"

export const COMPOSER_TYPES: ComposerType[] = [
  "note",
  "email",
  "call",
  "meeting",
  "task",
]

/** What the composer hands to `onLog`; the application stores it and adds it to `activities`. */
export interface ActivityDraft {
  type: ComposerType
  at: string
  subject?: string
  body?: string
  duration?: number
  outcome?: CallOutcome
  direction?: "in" | "out"
  /** Tasks. */
  taskType?: TaskType
}

/** The texts of the timeline. */
export interface CrmTimelineLabels {
  types: Record<ActivityType, string>
  outcomes: Record<CallOutcome, string>
  taskTypes: Record<TaskType, string>
  filter: string
  all: string
  pinned: string
  pin: string
  unpin: string
  upcoming: string
  empty: string
  /** `{name}` logged … */
  someone: string
  /** Short descriptions per type, `{actor}`. */
  summary: Record<ActivityType, string>
  /** Stage changes: `{from}`, `{to}`. */
  stageChange: string
  /** Emails: `{count}` opens. */
  opens: string
  inbound: string
  outbound: string
  comments: string
  /** `{count}` comments. */
  commentCount: string
  reply: string
  commentPlaceholder: string
  send: string
  mentions: string
  showMore: string
  showLess: string
  markDone: string
  done: string
  composer: {
    label: string
    tabs: Record<ComposerType, string>
    note: string
    subject: string
    body: string
    emailBody: string
    outcome: string
    direction: string
    duration: string
    minutes: string
    date: string
    time: string
    title: string
    taskType: string
    due: string
    log: Record<ComposerType, string>
    cancel: string
  }
  durationUnits: { h: string; min: string }
}

export const CRM_TIMELINE_LABELS: CrmTimelineLabels = {
  types: ACTIVITY_LABELS,
  outcomes: CALL_OUTCOME_LABELS,
  taskTypes: TASK_TYPE_LABELS,
  filter: "Filter activity",
  all: "All",
  pinned: "Pinned",
  pin: "Pin",
  unpin: "Unpin",
  upcoming: "Upcoming",
  empty: "No activity yet.",
  someone: "Someone",
  summary: {
    email: "{actor} sent an email",
    call: "{actor} logged a call",
    meeting: "{actor} logged a meeting",
    note: "{actor} left a note",
    task: "{actor} created a task",
    stage: "{actor} moved the deal",
    form: "Submitted a form",
    deal: "{actor} created a deal",
  },
  stageChange: "{from} → {to}",
  opens: "Opened {count}×",
  inbound: "Received",
  outbound: "Sent",
  comments: "Comments",
  commentCount: "{count} comments",
  reply: "Comment",
  commentPlaceholder: "Add a comment… Type @ to mention",
  send: "Comment",
  mentions: "Mention someone",
  showMore: "Show more",
  showLess: "Show less",
  markDone: "Mark as done",
  done: "Done",
  composer: {
    label: "Log activity",
    tabs: {
      note: "Note",
      email: "Email",
      call: "Call",
      meeting: "Meeting",
      task: "Task",
    },
    note: "Write a note…",
    subject: "Subject",
    body: "Notes",
    emailBody: "Message",
    outcome: "Outcome",
    direction: "Direction",
    duration: "Duration",
    minutes: "min",
    date: "Date",
    time: "Time",
    title: "Title",
    taskType: "Type",
    due: "Due",
    log: {
      note: "Save note",
      email: "Log email",
      call: "Log call",
      meeting: "Log meeting",
      task: "Create task",
    },
    cancel: "Cancel",
  },
  durationUnits: { h: "h", min: "min" },
}

const MENTION = /@\[([^\]]+)\]\(([^)]+)\)/g

/** Renders a comment body with `@[Name](id)` mentions as highlighted names. */
export function renderMentions(body: string): React.ReactNode[] {
  const parts: React.ReactNode[] = []
  let last = 0
  for (const match of body.matchAll(MENTION)) {
    if (match.index > last) parts.push(body.slice(last, match.index))
    parts.push(
      <span
        key={match.index}
        data-mention={match[2]}
        className="rounded bg-primary/10 px-0.5 font-medium text-primary"
      >
        @{match[1]}
      </span>
    )
    last = match.index + match[0].length
  }
  if (last < body.length) parts.push(body.slice(last))
  return parts
}

/** The ids of the users mentioned in a comment body. */
export function mentionedUsers(body: string): string[] {
  return [...body.matchAll(MENTION)].map((m) => m[2]!)
}

/**
 * The unified activity stream of a record (HubSpot / Pipedrive timeline): emails with opens, calls
 * with duration and outcome, meetings, notes, tasks, stage changes, form submissions and created
 * deals, by month, newest first. Pinned notes stay on top; type chips filter the stream; an inline
 * composer logs a note, email, call, meeting or task per type; every entry has a threaded comment
 * box with @mentions (`@[Name](userId)` in the body) and a pin toggle.
 *
 * Variants: `composer` "top" | "none"; `density` default or compact; `filters` on or off;
 * `emailComposer` replaces the plain email form (e.g. with the mail composer).
 */
export function CrmTimeline({
  activities,
  users = [],
  now,
  onLog,
  onPinChange,
  onComment,
  onTaskDone,
  composer = "top",
  composerTypes = COMPOSER_TYPES,
  defaultComposerType = "note",
  filters = true,
  defaultFilter = [],
  density = "default",
  emailComposer,
  locale = "en-US",
  timeZone = "UTC",
  labels: custom,
  className,
}: {
  activities: CrmActivity[]
  users?: CrmUser[]
  /** ISO date-time of "now", for relative times and the upcoming section. */
  now: string
  onLog?: (draft: ActivityDraft) => void
  onPinChange?: (id: string, pinned: boolean) => void
  /** A new comment; mentions are in `body` and listed in `mentions`. */
  onComment?: (activityId: string, body: string, mentions: string[]) => void
  onTaskDone?: (id: string, done: boolean) => void
  composer?: "top" | "none"
  composerTypes?: ComposerType[]
  defaultComposerType?: ComposerType
  filters?: boolean
  /** Types shown at first; empty for all. */
  defaultFilter?: ActivityType[]
  density?: "default" | "compact"
  /** Renders in place of the built-in email form; call `log` to add it to the stream. */
  emailComposer?: (log: (draft: ActivityDraft) => void) => React.ReactNode
  locale?: string
  timeZone?: string
  labels?: Partial<CrmTimelineLabels>
  className?: string
}) {
  const labels = mergeLabels(CRM_TIMELINE_LABELS, custom)
  const [types, setTypes] = React.useState<Set<ActivityType>>(
    () => new Set(defaultFilter)
  )
  const counts = new Map<ActivityType, number>()
  for (const a of activities) counts.set(a.type, (counts.get(a.type) ?? 0) + 1)
  const shown = activities.filter((a) => types.size === 0 || types.has(a.type))
  const pinned = shown.filter((a) => a.pinned)
  const rest = shown
    .filter((a) => !a.pinned)
    .sort((a, b) => b.at.localeCompare(a.at))

  const upcoming = rest.filter((a) => a.at > now).reverse()
  const past = rest.filter((a) => a.at <= now)
  const months = new Map<string, CrmActivity[]>()
  for (const a of past) {
    const key = a.at.slice(0, 7)
    months.set(key, [...(months.get(key) ?? []), a])
  }

  function toggle(type: ActivityType) {
    setTypes((current) => {
      const next = new Set(current)
      if (next.has(type)) next.delete(type)
      else next.add(type)
      return next
    })
  }

  const item = (a: CrmActivity) => (
    <TimelineItem
      key={a.id}
      activity={a}
      users={users}
      now={now}
      onPinChange={onPinChange}
      onComment={onComment}
      onTaskDone={onTaskDone}
      density={density}
      locale={locale}
      timeZone={timeZone}
      labels={labels}
    />
  )

  return (
    <section
      data-slot="crm-timeline"
      className={cn("flex flex-col gap-4", className)}
    >
      {composer === "top" && onLog && (
        <Composer
          types={composerTypes}
          defaultType={defaultComposerType}
          onLog={onLog}
          now={now}
          emailComposer={emailComposer}
          labels={labels}
        />
      )}
      {filters && (
        <div
          role="group"
          aria-label={labels.filter}
          className="flex flex-wrap items-center gap-1.5"
        >
          <FilterChip
            pressed={types.size === 0}
            onClick={() => setTypes(new Set())}
          >
            {labels.all}
            <span className="tabular-nums opacity-70">{activities.length}</span>
          </FilterChip>
          {ACTIVITY_TYPES.filter((t) => counts.get(t)).map((t) => {
            const Icon = activityIcon(t)
            return (
              <FilterChip
                key={t}
                pressed={types.has(t)}
                onClick={() => toggle(t)}
              >
                <Icon className="size-3.5" />
                {labels.types[t]}
                <span className="tabular-nums opacity-70">{counts.get(t)}</span>
              </FilterChip>
            )
          })}
        </div>
      )}
      {shown.length === 0 && (
        <p className="rounded-lg border border-dashed py-8 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      )}
      {pinned.length > 0 && (
        <TimelineSection title={labels.pinned} icon={PinIcon}>
          {pinned.map(item)}
        </TimelineSection>
      )}
      {upcoming.length > 0 && (
        <TimelineSection title={labels.upcoming} icon={ClockIcon}>
          {upcoming.map(item)}
        </TimelineSection>
      )}
      {[...months].map(([month, list]) => (
        <TimelineSection
          key={month}
          title={formatDate(`${month}-01`, locale, {
            month: "long",
            year: "numeric",
          })}
        >
          {list.map(item)}
        </TimelineSection>
      ))}
    </section>
  )
}

function FilterChip({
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
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      {children}
    </button>
  )
}

function TimelineSection({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon?: React.ElementType
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {Icon && <Icon className="size-3.5" />}
        {title}
      </h3>
      <ol className="relative flex flex-col gap-2 before:absolute before:top-2 before:bottom-2 before:left-[13px] before:w-px before:bg-border">
        {children}
      </ol>
    </section>
  )
}

function TimelineItem({
  activity: a,
  users,
  now,
  onPinChange,
  onComment,
  onTaskDone,
  density,
  locale,
  timeZone,
  labels,
}: {
  activity: CrmActivity
  users: CrmUser[]
  now: string
  onPinChange?: (id: string, pinned: boolean) => void
  onComment?: (activityId: string, body: string, mentions: string[]) => void
  onTaskDone?: (id: string, done: boolean) => void
  density: "default" | "compact"
  locale: string
  timeZone: string
  labels: CrmTimelineLabels
}) {
  const [expanded, setExpanded] = React.useState(false)
  const [commenting, setCommenting] = React.useState(false)
  const actor = byId(users, a.actorId)
  const comments = a.comments ?? []
  const long = (a.body?.length ?? 0) > 220
  const compact = density === "compact"
  const when = `${formatDate(a.at, locale, { day: "numeric", month: "short" })} · ${formatTime(a.at, locale, timeZone)}`

  return (
    <li className="relative flex gap-3" data-type={a.type}>
      <ActivityIcon
        type={a.type}
        label={labels.types[a.type]}
        className="z-10 ring-4 ring-background"
      />
      <article
        className={cn(
          "min-w-0 flex-1 rounded-lg border bg-card",
          compact ? "px-3 py-2" : "p-3",
          a.pinned && "border-warning/40"
        )}
      >
        <header className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
          <span className="font-medium">
            {fill(labels.summary[a.type], {
              actor: actor?.name ?? labels.someone,
            })}
          </span>
          {a.type === "email" && a.direction && (
            <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground">
              {a.direction === "in" ? (
                <ArrowDownLeftIcon className="size-3" />
              ) : (
                <ArrowUpRightIcon className="size-3" />
              )}
              {a.direction === "in" ? labels.inbound : labels.outbound}
            </span>
          )}
          <time
            dateTime={a.at}
            title={formatRelative(a.at, now, locale)}
            className="ml-auto text-xs text-muted-foreground tabular-nums"
          >
            {when}
          </time>
          {onPinChange && (a.type === "note" || a.pinned) && (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-pressed={!!a.pinned}
              aria-label={a.pinned ? labels.unpin : labels.pin}
              title={a.pinned ? labels.unpin : labels.pin}
              onClick={() => onPinChange(a.id, !a.pinned)}
            >
              {a.pinned ? <PinOffIcon /> : <PinIcon />}
            </Button>
          )}
        </header>
        {a.type === "task" ? (
          <label className="mt-1 flex items-center gap-2 text-sm">
            <Checkbox
              checked={!!a.done}
              disabled={!onTaskDone}
              onCheckedChange={(checked) => onTaskDone?.(a.id, checked)}
              aria-label={labels.markDone}
            />
            <span
              className={cn(a.done && "text-muted-foreground line-through")}
            >
              {a.subject}
            </span>
          </label>
        ) : (
          a.subject && <p className="mt-1 text-sm font-medium">{a.subject}</p>
        )}
        {(a.type === "call" ||
          a.type === "meeting" ||
          a.type === "email" ||
          a.type === "stage") && (
          <div className="mt-1 flex flex-wrap gap-1.5 text-xs">
            {a.type === "stage" && a.fromStage && a.toStage && (
              <span className="rounded-md bg-muted px-1.5 py-0.5">
                {fill(labels.stageChange, { from: a.fromStage, to: a.toStage })}
              </span>
            )}
            {a.duration !== undefined && (
              <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5">
                <ClockIcon className="size-3" />
                {formatDuration(a.duration, labels.durationUnits)}
              </span>
            )}
            {a.outcome && (
              <span
                className={cn(
                  "rounded-md px-1.5 py-0.5 font-medium",
                  a.outcome === "connected"
                    ? "bg-success/10 text-success"
                    : "bg-warning/10 text-warning"
                )}
              >
                {labels.outcomes[a.outcome]}
              </span>
            )}
            {a.type === "email" && a.opens !== undefined && a.opens > 0 && (
              <span className="inline-flex items-center gap-1 rounded-md bg-info/10 px-1.5 py-0.5 text-info">
                <EyeIcon className="size-3" />
                {fill(labels.opens, { count: a.opens })}
              </span>
            )}
          </div>
        )}
        {a.body && (
          <div className="mt-1.5">
            <p
              className={cn(
                "text-sm whitespace-pre-wrap text-muted-foreground",
                long && !expanded && "line-clamp-3"
              )}
            >
              {a.body}
            </p>
            {long && (
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded((e) => !e)}
                className="text-xs font-medium text-primary hover:underline"
              >
                {expanded ? labels.showLess : labels.showMore}
              </button>
            )}
          </div>
        )}
        {a.form && (
          <div className="mt-1.5 rounded-md bg-muted/50 p-2 text-sm">
            <p className="font-medium">{a.form.name}</p>
            <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs">
              {Object.entries(a.form.fields).map(([k, v]) => (
                <React.Fragment key={k}>
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd>{v}</dd>
                </React.Fragment>
              ))}
            </dl>
          </div>
        )}
        {(comments.length > 0 || onComment) && (
          <footer className="mt-2 flex flex-col gap-2 border-t pt-2">
            {comments.length > 0 && (
              <ol aria-label={labels.comments} className="flex flex-col gap-2">
                {comments.map((c) => (
                  <Comment
                    key={c.id}
                    comment={c}
                    users={users}
                    locale={locale}
                    timeZone={timeZone}
                  />
                ))}
              </ol>
            )}
            {onComment &&
              (commenting ? (
                <CommentBox
                  users={users}
                  labels={labels}
                  onCancel={() => setCommenting(false)}
                  onSubmit={(body) => {
                    onComment(a.id, body, mentionedUsers(body))
                    setCommenting(false)
                  }}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setCommenting(true)}
                  className="inline-flex w-fit items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  <MessageSquareIcon className="size-3.5" />
                  {comments.length
                    ? fill(labels.commentCount, { count: comments.length })
                    : labels.reply}
                </button>
              ))}
          </footer>
        )}
      </article>
    </li>
  )
}

function Comment({
  comment,
  users,
  locale,
  timeZone,
}: {
  comment: CrmComment
  users: CrmUser[]
  locale: string
  timeZone: string
}) {
  const author = byId(users, comment.authorId)
  return (
    <li className="flex gap-2">
      <UserAvatar
        name={author?.name ?? "?"}
        email={author?.email ?? comment.authorId}
        className="size-6 rounded-full *:rounded-full *:text-[0.55rem]"
      />
      <div className="min-w-0 flex-1 text-sm">
        <span className="font-medium">{author?.name}</span>{" "}
        <time dateTime={comment.at} className="text-xs text-muted-foreground">
          {formatDate(comment.at, locale, { day: "numeric", month: "short" })} ·{" "}
          {formatTime(comment.at, locale, timeZone)}
        </time>
        <p className="break-words">{renderMentions(comment.body)}</p>
      </div>
    </li>
  )
}

/**
 * A comment field with @mention suggestions: typing "@" and letters lists matching users
 * (arrow keys and Enter pick one, Escape closes); the mention is stored as `@[Name](id)`.
 */
export function CommentBox({
  users,
  onSubmit,
  onCancel,
  labels: custom,
}: {
  users: CrmUser[]
  onSubmit: (body: string) => void
  onCancel?: () => void
  labels?: Partial<
    Pick<CrmTimelineLabels, "commentPlaceholder" | "send" | "mentions"> & {
      composer: { cancel: string }
    }
  >
}) {
  const labels = {
    commentPlaceholder: CRM_TIMELINE_LABELS.commentPlaceholder,
    send: CRM_TIMELINE_LABELS.send,
    mentions: CRM_TIMELINE_LABELS.mentions,
    cancel: CRM_TIMELINE_LABELS.composer.cancel,
    ...custom,
    ...(custom?.composer ? { cancel: custom.composer.cancel } : {}),
  }
  const [text, setText] = React.useState("")
  const [query, setQuery] = React.useState<string | null>(null)
  const [active, setActive] = React.useState(0)
  const ref = React.useRef<HTMLTextAreaElement | null>(null)
  const listId = React.useId()
  const matches =
    query === null
      ? []
      : users
          .filter((u) => u.name.toLowerCase().includes(query.toLowerCase()))
          .slice(0, 6)

  function update(value: string, caret: number) {
    setText(value)
    const m = /(^|\s)@([\w-]*)$/.exec(value.slice(0, caret))
    setQuery(m ? m[2]! : null)
    setActive(0)
  }

  function choose(user: CrmUser) {
    const el = ref.current
    const caret = el?.selectionStart ?? text.length
    const before = text
      .slice(0, caret)
      .replace(/@([\w-]*)$/, `@[${user.name}](${user.id}) `)
    const next = before + text.slice(caret)
    setText(next)
    setQuery(null)
    requestAnimationFrame(() => {
      el?.focus()
      el?.setSelectionRange(before.length, before.length)
    })
  }

  // Shows the stored markup as readable "@Name" while typing is kept simple: the raw text stays
  // in the field so the mention survives editing.
  return (
    <form
      className="relative flex flex-col gap-1.5"
      onSubmit={(e) => {
        e.preventDefault()
        if (text.trim()) onSubmit(text.trim())
      }}
    >
      <Textarea
        ref={(el) => {
          ref.current = el
          el?.focus()
        }}
        rows={2}
        value={text}
        placeholder={labels.commentPlaceholder}
        aria-label={labels.commentPlaceholder}
        role="combobox"
        aria-expanded={matches.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          matches.length ? `${listId}-${active}` : undefined
        }
        onChange={(e) => update(e.target.value, e.target.selectionStart)}
        onKeyDown={(e) => {
          if (matches.length) {
            if (e.key === "ArrowDown") {
              e.preventDefault()
              setActive((i) => (i + 1) % matches.length)
              return
            }
            if (e.key === "ArrowUp") {
              e.preventDefault()
              setActive((i) => (i - 1 + matches.length) % matches.length)
              return
            }
            if (e.key === "Enter" || e.key === "Tab") {
              e.preventDefault()
              choose(matches[active]!)
              return
            }
            if (e.key === "Escape") {
              e.preventDefault()
              setQuery(null)
              return
            }
          }
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault()
            e.currentTarget.form?.requestSubmit()
          }
          if (e.key === "Escape" && onCancel) onCancel()
        }}
      />
      {matches.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          aria-label={labels.mentions}
          className="absolute top-full left-0 z-20 mt-1 w-60 rounded-lg border bg-popover p-1 shadow-md"
        >
          {matches.map((u, i) => (
            <li
              key={u.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault()
                choose(u)
              }}
              className={cn(
                "flex cursor-default items-center gap-2 rounded-md px-2 py-1 text-sm",
                i === active && "bg-muted"
              )}
            >
              <UserAvatar
                name={u.name}
                email={u.email}
                className="size-5 rounded-full *:rounded-full *:text-[0.55rem]"
              />
              {u.name}
            </li>
          ))}
        </ul>
      )}
      <div className="flex justify-end gap-1">
        {onCancel && (
          <Button type="button" variant="ghost" size="xs" onClick={onCancel}>
            {labels.cancel}
          </Button>
        )}
        <Button type="submit" size="xs" disabled={!text.trim()}>
          {labels.send}
        </Button>
      </div>
    </form>
  )
}

function Composer({
  types,
  defaultType,
  onLog,
  now,
  emailComposer,
  labels,
}: {
  types: ComposerType[]
  defaultType: ComposerType
  onLog: (draft: ActivityDraft) => void
  now: string
  emailComposer?: (log: (draft: ActivityDraft) => void) => React.ReactNode
  labels: CrmTimelineLabels
}) {
  const [type, setType] = React.useState<ComposerType>(defaultType)
  const [open, setOpen] = React.useState(false)
  const [subject, setSubject] = React.useState("")
  const [body, setBody] = React.useState("")
  const [outcome, setOutcome] = React.useState<CallOutcome>("connected")
  const [direction, setDirection] = React.useState<"in" | "out">("out")
  const [duration, setDuration] = React.useState("15")
  const [date, setDate] = React.useState(now.slice(0, 10))
  const [time, setTime] = React.useState(now.slice(11, 16))
  const [taskType, setTaskType] = React.useState<TaskType>("todo")
  const c = labels.composer

  function reset() {
    setSubject("")
    setBody("")
    setOpen(false)
  }

  function log(draft: ActivityDraft) {
    onLog(draft)
    reset()
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const at = `${date}T${time || "09:00"}:00Z`
    if (type === "note" && !body.trim()) return
    if (type === "task" && !subject.trim()) return
    log({
      type,
      at: type === "note" ? now : at,
      subject: subject.trim() || undefined,
      body: body.trim() || undefined,
      duration:
        type === "call" || type === "meeting"
          ? Number(duration) || undefined
          : undefined,
      outcome: type === "call" ? outcome : undefined,
      direction: type === "call" || type === "email" ? direction : undefined,
      taskType: type === "task" ? taskType : undefined,
    })
  }

  return (
    <div
      data-slot="crm-timeline-composer"
      className="rounded-lg border bg-card"
      aria-label={c.label}
      role="region"
    >
      <UnderlineTabs value={type} onValueChange={setType}>
        <UnderlineTabsList aria-label={c.label} className="px-1">
          {types.map((t) => {
            const Icon = activityIcon(t)
            return (
              <UnderlineTabsTrigger
                key={t}
                value={t}
                onClick={() => setOpen(true)}
              >
                <Icon className="size-3.5" />
                {c.tabs[t]}
              </UnderlineTabsTrigger>
            )
          })}
        </UnderlineTabsList>
      </UnderlineTabs>
      {type === "email" && emailComposer && open ? (
        <div className="p-3">{emailComposer(log)}</div>
      ) : (
        <form
          onSubmit={submit}
          className="flex flex-col gap-2 p-3"
          role="tabpanel"
        >
          {(type === "email" ||
            type === "meeting" ||
            type === "task" ||
            type === "call") &&
            (open || type === "task") && (
              <Input
                aria-label={type === "task" ? c.title : c.subject}
                placeholder={type === "task" ? c.title : c.subject}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required={type === "task"}
              />
            )}
          {type !== "task" && (
            <Textarea
              aria-label={
                type === "note"
                  ? c.note
                  : type === "email"
                    ? c.emailBody
                    : c.body
              }
              placeholder={
                type === "note"
                  ? c.note
                  : type === "email"
                    ? c.emailBody
                    : c.body
              }
              rows={open ? 3 : 1}
              value={body}
              onFocus={() => setOpen(true)}
              onChange={(e) => setBody(e.target.value)}
            />
          )}
          {open && (
            <div className="flex flex-wrap items-end gap-2">
              {type === "call" && (
                <Field label={c.outcome}>
                  <NativeSelect
                    size="sm"
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value as CallOutcome)}
                  >
                    {(Object.keys(labels.outcomes) as CallOutcome[]).map(
                      (o) => (
                        <NativeSelectOption key={o} value={o}>
                          {labels.outcomes[o]}
                        </NativeSelectOption>
                      )
                    )}
                  </NativeSelect>
                </Field>
              )}
              {(type === "call" || type === "email") && (
                <Field label={c.direction}>
                  <NativeSelect
                    size="sm"
                    value={direction}
                    onChange={(e) =>
                      setDirection(e.target.value as "in" | "out")
                    }
                  >
                    <NativeSelectOption value="out">
                      {labels.outbound}
                    </NativeSelectOption>
                    <NativeSelectOption value="in">
                      {labels.inbound}
                    </NativeSelectOption>
                  </NativeSelect>
                </Field>
              )}
              {(type === "call" || type === "meeting") && (
                <Field label={`${c.duration} (${c.minutes})`}>
                  <Input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="h-7 w-20"
                  />
                </Field>
              )}
              {type === "task" && (
                <Field label={c.taskType}>
                  <NativeSelect
                    size="sm"
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value as TaskType)}
                  >
                    {(Object.keys(labels.taskTypes) as TaskType[]).map((t) => (
                      <NativeSelectOption key={t} value={t}>
                        {labels.taskTypes[t]}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </Field>
              )}
              {type !== "note" && (
                <>
                  <Field label={type === "task" ? c.due : c.date}>
                    <Input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="h-7"
                    />
                  </Field>
                  <Field label={c.time}>
                    <Input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="h-7"
                    />
                  </Field>
                </>
              )}
              <div className="ml-auto flex gap-1">
                <Button type="button" variant="ghost" size="sm" onClick={reset}>
                  {c.cancel}
                </Button>
                <Button type="submit" size="sm">
                  <CheckIcon />
                  {c.log[type]}
                </Button>
              </div>
            </div>
          )}
        </form>
      )}
    </div>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="flex flex-col gap-1 text-xs text-muted-foreground">
      {label}
      {children}
    </label>
  )
}
