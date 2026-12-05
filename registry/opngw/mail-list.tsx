"use client"

import {
  ArchiveIcon,
  ChevronsRightIcon,
  ClockIcon,
  InboxIcon,
  MailIcon,
  MailOpenIcon,
  PaperclipIcon,
  StarIcon,
  Trash2Icon,
} from "lucide-react"
import * as React from "react"

import {
  addressName,
  fill,
  formatMailDate,
  labelColor,
  MAIL_DRAG_TYPE,
  type MailLabel,
  type MailThreadSummary,
  useMailNow,
} from "@/components/opngw/mail-shared"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** What the list can ask for: one action on one or more threads. */
export type MailListAction =
  | "archive"
  | "delete"
  | "read"
  | "unread"
  | "star"
  | "unstar"
  | "spam"
  | "important"
  | "unimportant"

export type MailListDensity = "comfortable" | "compact"

/** A snooze choice; the date is computed when the menu opens. */
export interface MailSnoozeOption {
  id: string
  label: string
  date: (now: Date) => Date
}

export interface MailListLabels {
  list: string
  selectAll: string
  select: string
  star: string
  unstar: string
  important: string
  attachments: string
  draft: string
  me: string
  archive: string
  delete: string
  markRead: string
  markUnread: string
  snooze: string
  snoozeUntil: string
  snoozedUntil: string
  scheduledFor: string
  selected: string
  emptyTitle: string
  emptyDescription: string
  loading: string
  announce: Record<MailListAction | "snooze", string>
}

export const MAIL_LIST_LABELS: MailListLabels = {
  list: "Conversations",
  selectAll: "Select all conversations",
  select: "Select {subject}",
  star: "Star",
  unstar: "Remove star",
  important: "Important",
  attachments: "Has attachments",
  draft: "Draft",
  me: "me",
  archive: "Archive",
  delete: "Delete",
  markRead: "Mark as read",
  markUnread: "Mark as unread",
  snooze: "Snooze",
  snoozeUntil: "Snooze until…",
  snoozedUntil: "Snoozed until {date}",
  scheduledFor: "Scheduled for {date}",
  selected: "{count} selected",
  emptyTitle: "Nothing here",
  emptyDescription: "No conversations in this folder.",
  loading: "Loading conversations",
  announce: {
    archive: "{count} conversations archived",
    delete: "{count} conversations moved to trash",
    read: "{count} conversations marked as read",
    unread: "{count} conversations marked as unread",
    star: "{count} conversations starred",
    unstar: "{count} conversations unstarred",
    spam: "{count} conversations reported as spam",
    important: "{count} conversations marked important",
    unimportant: "{count} conversations marked not important",
    snooze: "{count} conversations snoozed",
  },
}

const at = (now: Date, days: number, hour: number) => {
  const d = new Date(now)
  d.setDate(d.getDate() + days)
  d.setHours(hour, 0, 0, 0)
  return d
}

/** Later today, tomorrow, this weekend, next week. */
export const MAIL_SNOOZE_OPTIONS: MailSnoozeOption[] = [
  {
    id: "later",
    label: "Later today",
    date: (now) => new Date(now.getTime() + 3 * 3600_000),
  },
  { id: "tomorrow", label: "Tomorrow", date: (now) => at(now, 1, 8) },
  {
    id: "weekend",
    label: "This weekend",
    date: (now) => at(now, (6 - now.getDay() + 7) % 7 || 7, 9),
  },
  {
    id: "week",
    label: "Next week",
    date: (now) => at(now, (8 - now.getDay()) % 7 || 7, 8),
  },
]

const HEIGHT: Record<MailListDensity, number> = { comfortable: 72, compact: 40 }
const OVERSCAN = 8

/** A label chip as rows and the reading pane show it. */
export function MailLabelChip({
  label,
  index,
  className,
}: {
  label: MailLabel
  index: number
  className?: string
}) {
  const color = labelColor(label, index)
  return (
    <span
      className={cn(
        "inline-flex h-5 max-w-32 shrink-0 items-center rounded px-1.5 text-[11px] leading-none font-medium",
        className
      )}
      style={{
        color: `color-mix(in oklab, ${color} 75%, var(--foreground))`,
        backgroundColor: `color-mix(in oklab, ${color} 16%, transparent)`,
      }}
    >
      <span className="truncate">{label.name}</span>
    </span>
  )
}

/** A snooze menu; `onSnooze` gets the chosen ISO date. */
export function MailSnoozeMenu({
  options = MAIL_SNOOZE_OPTIONS,
  onSnooze,
  locale,
  trigger,
  title,
}: {
  options?: MailSnoozeOption[]
  onSnooze: (iso: string) => void
  locale?: string
  /** The trigger element (rendered through `render`). */
  trigger: React.ReactElement
  title: string
}) {
  const [now, setNow] = React.useState<Date>()
  return (
    <DropdownMenu onOpenChange={(open) => open && setNow(new Date())}>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{title}</DropdownMenuLabel>
          {now
            ? options.map((option) => {
                const date = option.date(now)
                return (
                  <DropdownMenuItem
                    key={option.id}
                    onClick={() => onSnooze(date.toISOString())}
                  >
                    <span className="flex-1">{option.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Intl.DateTimeFormat(locale ?? "en-US", {
                        weekday: "short",
                        hour: "numeric",
                        minute: "2-digit",
                      }).format(date)}
                    </span>
                  </DropdownMenuItem>
                )
              })
            : null}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * The message list: conversations with senders and count, subject, snippet, labels, attachment
 * icon, date, star and importance; unread rows bold. Hover actions archive, delete, mark read and
 * snooze; checkboxes with shift-click ranges select for the bulk bar; rows drag onto
 * `MailboxNav` entries. Only the visible rows render, so long folders stay fast. Arrow keys move
 * the cursor (Shift extends the selection), Enter opens, Space selects.
 */
export function MailList({
  threads,
  mailLabels = [],
  activeId,
  onActiveChange,
  openId,
  onOpen,
  selected = [],
  onSelectedChange,
  onAction,
  onSnooze,
  snoozeOptions,
  density = "comfortable",
  locale,
  now: fixedNow,
  me,
  empty,
  loading = false,
  toolbar,
  bulkActions,
  draggable = true,
  labels: custom,
  className,
}: {
  threads: MailThreadSummary[]
  /** Every label, to resolve the ids on threads. */
  mailLabels?: MailLabel[]
  /** The keyboard cursor. */
  activeId?: string
  onActiveChange?: (id: string) => void
  /** The thread shown in the reading pane. */
  openId?: string
  onOpen?: (id: string) => void
  selected?: string[]
  onSelectedChange?: (ids: string[]) => void
  onAction?: (action: MailListAction, ids: string[]) => void
  /** Shows the snooze action; gets the ISO date. */
  onSnooze?: (ids: string[], until: string) => void
  snoozeOptions?: MailSnoozeOption[]
  density?: MailListDensity
  locale?: string
  /** A fixed "now" for relative dates (tests, screenshots). */
  now?: Date | string
  /** The viewer's address: shown as "me" among the senders. */
  me?: string
  /** Replaces the empty state, e.g. one per folder. */
  empty?: React.ReactNode
  /** Skeleton rows at the density's height while the threads load. */
  loading?: boolean
  /** Extra controls next to the select-all checkbox (refresh, density, pagination). */
  toolbar?: React.ReactNode
  /** Extra bulk controls, e.g. a "Move to" menu, for the selected ids. */
  bulkActions?: (ids: string[]) => React.ReactNode
  draggable?: boolean
  labels?: Partial<MailListLabels>
  className?: string
}) {
  const labels: MailListLabels = {
    ...MAIL_LIST_LABELS,
    ...custom,
    announce: { ...MAIL_LIST_LABELS.announce, ...custom?.announce },
  }
  const now = useMailNow(fixedNow)
  const baseId = React.useId()
  const rowId = (id: string) => `${baseId}-row-${id}`
  const height = HEIGHT[density]
  const [view, setView] = React.useState({ top: 0, height: 800 })
  const [announcement, setAnnouncement] = React.useState("")
  const anchor = React.useRef<string | undefined>(undefined)
  const scrolledTo = React.useRef<string | undefined>(undefined)
  const selectedSet = new Set(selected)
  const labelIndex = new Map(mailLabels.map((l, i) => [l.id, i]))
  const activeIndex = threads.findIndex((t) => t.id === activeId)

  const first = Math.max(0, Math.floor(view.top / height) - OVERSCAN)
  const last = Math.min(
    threads.length,
    Math.ceil((view.top + view.height) / height) + OVERSCAN
  )

  // The scroller: measures itself and keeps the cursor in view when it moves (only then, so
  // scrolling by hand is never undone).
  const scroller = (node: HTMLDivElement | null) => {
    if (!node) return
    if (activeId && scrolledTo.current !== activeId && activeIndex >= 0) {
      scrolledTo.current = activeId
      const top = activeIndex * height
      if (top < node.scrollTop) node.scrollTop = top
      else if (top + height > node.scrollTop + node.clientHeight)
        node.scrollTop = top + height - node.clientHeight
    }
    const observer = new ResizeObserver(() =>
      setView((v) =>
        v.height === node.clientHeight && v.top === node.scrollTop
          ? v
          : { top: node.scrollTop, height: node.clientHeight }
      )
    )
    observer.observe(node)
    return () => observer.disconnect()
  }

  const act = (action: MailListAction, ids: string[]) => {
    if (!ids.length) return
    onAction?.(action, ids)
    setAnnouncement(fill(labels.announce[action], { count: ids.length }))
    if (["archive", "delete", "spam"].includes(action))
      onSelectedChange?.(selected.filter((id) => !ids.includes(id)))
  }
  const snooze = (ids: string[], iso: string) => {
    onSnooze?.(ids, iso)
    setAnnouncement(fill(labels.announce.snooze, { count: ids.length }))
    onSelectedChange?.(selected.filter((id) => !ids.includes(id)))
  }

  const toggle = (id: string, range: boolean) => {
    const from = anchor.current
      ? threads.findIndex((t) => t.id === anchor.current)
      : -1
    const to = threads.findIndex((t) => t.id === id)
    if (range && from >= 0 && to >= 0) {
      const ids = threads
        .slice(Math.min(from, to), Math.max(from, to) + 1)
        .map((t) => t.id)
      const on = !selectedSet.has(id)
      onSelectedChange?.(
        on
          ? [...new Set([...selected, ...ids])]
          : selected.filter((s) => !ids.includes(s))
      )
    } else {
      onSelectedChange?.(
        selectedSet.has(id)
          ? selected.filter((s) => s !== id)
          : [...selected, id]
      )
    }
    anchor.current = id
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || !threads.length) return
    const move = (index: number) => {
      const next = threads[Math.max(0, Math.min(threads.length - 1, index))]
      if (!next) return
      if (event.shiftKey && activeId) {
        onSelectedChange?.([...new Set([...selected, activeId, next.id])])
      }
      onActiveChange?.(next.id)
    }
    const page = Math.max(1, Math.floor(view.height / height) - 1)
    switch (event.key) {
      case "ArrowDown":
        move(activeIndex + 1)
        break
      case "ArrowUp":
        move(activeIndex < 0 ? 0 : activeIndex - 1)
        break
      case "PageDown":
        move(activeIndex + page)
        break
      case "PageUp":
        move(activeIndex - page)
        break
      case "Home":
        move(0)
        break
      case "End":
        move(threads.length - 1)
        break
      case "Enter":
        if (activeId) onOpen?.(activeId)
        break
      case " ":
        if (activeId) toggle(activeId, event.shiftKey)
        break
      case "a":
        if (!(event.metaKey || event.ctrlKey)) return
        onSelectedChange?.(threads.map((t) => t.id))
        break
      default:
        return
    }
    event.preventDefault()
  }

  const dragStart = (event: React.DragEvent, thread: MailThreadSummary) => {
    const ids = selectedSet.has(thread.id) ? selected : [thread.id]
    event.dataTransfer.effectAllowed = "move"
    event.dataTransfer.setData(MAIL_DRAG_TYPE, JSON.stringify(ids))
    event.dataTransfer.setData(
      "text/plain",
      threads
        .filter((t) => ids.includes(t.id))
        .map((t) => t.subject)
        .join("\n")
    )
    const ghost = document.createElement("div")
    ghost.textContent =
      ids.length > 1
        ? fill(labels.selected, { count: ids.length })
        : thread.subject
    ghost.className =
      "fixed -top-96 left-0 max-w-64 truncate rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground shadow-lg"
    document.body.append(ghost)
    event.dataTransfer.setDragImage(ghost, 12, 12)
    setTimeout(() => ghost.remove())
  }

  const senders = (thread: MailThreadSummary) => {
    const names: string[] = []
    for (const p of thread.participants) {
      const name =
        me && p.email.toLowerCase() === me.toLowerCase()
          ? labels.me
          : addressName(p).split(" ")[0]
      if (!names.includes(name)) names.push(name)
    }
    const shown =
      names.length > 3
        ? `${names[0]} … ${names.slice(-2).join(", ")}`
        : thread.participants.length === 1
          ? addressName(thread.participants[0])
          : names.join(", ")
    return shown
  }

  const allSelected = threads.length > 0 && selected.length === threads.length
  const bar = (
    <div
      role="toolbar"
      aria-label={labels.list}
      className="flex h-11 shrink-0 items-center gap-1 border-b px-3"
    >
      <Checkbox
        aria-label={labels.selectAll}
        checked={allSelected}
        indeterminate={selected.length > 0 && !allSelected}
        onCheckedChange={() =>
          onSelectedChange?.(allSelected ? [] : threads.map((t) => t.id))
        }
        className="mr-2"
      />
      {selected.length ? (
        <>
          <span className="mr-2 text-sm text-muted-foreground tabular-nums">
            {fill(labels.selected, { count: selected.length })}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={labels.archive}
            title={labels.archive}
            onClick={() => act("archive", selected)}
          >
            <ArchiveIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={labels.delete}
            title={labels.delete}
            onClick={() => act("delete", selected)}
          >
            <Trash2Icon />
          </Button>
          {threads.some((t) => selectedSet.has(t.id) && t.unread) ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={labels.markRead}
              title={labels.markRead}
              onClick={() => act("read", selected)}
            >
              <MailOpenIcon />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={labels.markUnread}
              title={labels.markUnread}
              onClick={() => act("unread", selected)}
            >
              <MailIcon />
            </Button>
          )}
          {onSnooze ? (
            <MailSnoozeMenu
              options={snoozeOptions}
              locale={locale}
              title={labels.snoozeUntil}
              onSnooze={(iso) => snooze(selected, iso)}
              trigger={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={labels.snooze}
                  title={labels.snooze}
                >
                  <ClockIcon />
                </Button>
              }
            />
          ) : null}
          {bulkActions?.(selected)}
        </>
      ) : null}
      <div className="ml-auto flex items-center gap-1">{toolbar}</div>
    </div>
  )

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      {bar}
      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>
      {loading ? (
        <div role="status" className="min-h-0 flex-1 overflow-hidden">
          <span className="sr-only">{labels.loading}</span>
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              className="flex items-center gap-2 border-b px-3"
              style={{ height }}
            >
              <span className="flex shrink-0 items-center gap-2 px-1">
                <Skeleton className="size-4 rounded-sm" />
                <Skeleton className="size-4 rounded-sm" />
                <span className="w-4" />
              </span>
              <span
                className={cn(
                  "flex min-w-0 flex-1 gap-x-3",
                  density === "compact"
                    ? "items-center"
                    : "flex-col justify-center gap-y-2"
                )}
              >
                <Skeleton
                  className={cn(
                    "h-3.5 shrink-0",
                    density === "compact" ? "w-40" : i % 2 ? "w-28" : "w-36"
                  )}
                />
                <Skeleton
                  className={cn("h-3.5", ["w-3/4", "w-1/2", "w-2/3"][i % 3])}
                />
              </span>
              <Skeleton className="h-3 w-12 shrink-0" />
            </div>
          ))}
        </div>
      ) : threads.length === 0 ? (
        (empty ?? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
            <InboxIcon className="size-10 text-muted-foreground/60" />
            <p className="font-medium">{labels.emptyTitle}</p>
            <p className="text-sm text-muted-foreground">
              {labels.emptyDescription}
            </p>
          </div>
        ))
      ) : (
        <div
          ref={scroller}
          onScroll={(event) => {
            const node = event.currentTarget
            setView({ top: node.scrollTop, height: node.clientHeight })
          }}
          role="grid"
          aria-label={labels.list}
          aria-rowcount={threads.length}
          aria-multiselectable
          aria-activedescendant={
            activeIndex >= first && activeIndex < last && activeId
              ? rowId(activeId)
              : undefined
          }
          tabIndex={0}
          onKeyDown={onKeyDown}
          onFocus={(event) => {
            if (event.target === event.currentTarget && !activeId && threads[0])
              onActiveChange?.(threads[0].id)
          }}
          className="relative min-h-0 flex-1 overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          <div style={{ height: threads.length * height }} role="presentation">
            {threads.slice(first, last).map((thread, i) => {
              const index = first + i
              const isSelected = selectedSet.has(thread.id)
              const isActive = thread.id === activeId
              const isOpen = thread.id === openId
              const threadLabels = (thread.labels ?? [])
                .map((id) => mailLabels.find((l) => l.id === id))
                .filter((l): l is MailLabel => !!l)
              const date = thread.scheduledFor ?? thread.snoozedUntil
              return (
                <div
                  key={thread.id}
                  id={rowId(thread.id)}
                  role="row"
                  aria-rowindex={index + 1}
                  aria-selected={isSelected}
                  data-active={isActive || undefined}
                  draggable={draggable}
                  onDragStart={(event) => dragStart(event, thread)}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey) {
                      toggle(thread.id, false)
                      return
                    }
                    if (event.shiftKey) {
                      toggle(thread.id, true)
                      return
                    }
                    onActiveChange?.(thread.id)
                    onOpen?.(thread.id)
                  }}
                  className={cn(
                    "group/row absolute inset-x-0 flex cursor-pointer items-center gap-2 border-b px-3 text-sm select-none",
                    thread.unread
                      ? "bg-background"
                      : "bg-muted/30 text-muted-foreground",
                    isSelected && "bg-primary/8",
                    isOpen && "bg-accent text-accent-foreground",
                    "hover:z-10 hover:shadow-[inset_0_0_0_1px_var(--border)]",
                    isActive &&
                      "before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-primary"
                  )}
                  style={{ top: index * height, height }}
                >
                  <div
                    role="gridcell"
                    className="flex shrink-0 items-center gap-1 self-stretch"
                  >
                    <span
                      className="flex items-center px-1"
                      onClick={(event) => {
                        event.stopPropagation()
                        toggle(thread.id, event.shiftKey)
                      }}
                    >
                      <Checkbox
                        tabIndex={-1}
                        aria-label={fill(labels.select, {
                          subject: thread.subject,
                        })}
                        checked={isSelected}
                      />
                    </span>
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={thread.starred ? labels.unstar : labels.star}
                      aria-pressed={!!thread.starred}
                      onClick={(event) => {
                        event.stopPropagation()
                        act(thread.starred ? "unstar" : "star", [thread.id])
                      }}
                      className={cn(
                        "grid size-6 place-items-center rounded hover:bg-muted",
                        thread.starred
                          ? "text-amber-500"
                          : "text-muted-foreground/50 hover:text-foreground"
                      )}
                    >
                      <StarIcon
                        className="size-4"
                        fill={thread.starred ? "currentColor" : "none"}
                      />
                    </button>
                    {thread.important ? (
                      <ChevronsRightIcon
                        aria-label={labels.important}
                        className="size-4 text-amber-500"
                      />
                    ) : (
                      <span className="w-4" />
                    )}
                  </div>
                  <div
                    role="gridcell"
                    className={cn(
                      "flex min-w-0 flex-1 gap-x-3",
                      density === "compact"
                        ? "items-center"
                        : "flex-col justify-center gap-y-0.5"
                    )}
                  >
                    <div
                      className={cn(
                        "flex min-w-0 items-center gap-1.5",
                        density === "compact" && "w-44 shrink-0"
                      )}
                    >
                      <span
                        className={cn(
                          "truncate",
                          thread.unread && "font-semibold text-foreground"
                        )}
                      >
                        {senders(thread)}
                      </span>
                      {thread.count > 1 ? (
                        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                          {thread.count}
                        </span>
                      ) : null}
                      {thread.draft ? (
                        <span className="shrink-0 text-xs text-destructive">
                          {labels.draft}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex min-w-0 items-center gap-1.5">
                      {threadLabels.map((label) => (
                        <MailLabelChip
                          key={label.id}
                          label={label}
                          index={labelIndex.get(label.id) ?? 0}
                        />
                      ))}
                      <span
                        className={cn(
                          "shrink-0 truncate",
                          density === "compact" ? "max-w-[50%]" : "max-w-full",
                          thread.unread && "font-semibold text-foreground"
                        )}
                      >
                        {thread.subject}
                      </span>
                      {thread.snippet ? (
                        <span className="min-w-0 truncate text-muted-foreground">
                          {" – "}
                          {thread.snippet}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div
                    role="gridcell"
                    className="relative flex shrink-0 items-center gap-2 self-stretch"
                  >
                    {thread.attachments ? (
                      <PaperclipIcon
                        aria-label={labels.attachments}
                        className="size-3.5 text-muted-foreground group-hover/row:hidden"
                      />
                    ) : null}
                    <span
                      className={cn(
                        "flex w-16 items-center justify-end gap-1 text-right text-xs tabular-nums group-hover/row:hidden",
                        thread.unread && "font-semibold text-foreground"
                      )}
                      title={
                        date
                          ? fill(
                              thread.scheduledFor
                                ? labels.scheduledFor
                                : labels.snoozedUntil,
                              {
                                date: formatMailDate(date, {
                                  locale,
                                  style: "long",
                                }),
                              }
                            )
                          : formatMailDate(thread.date, {
                              locale,
                              style: "long",
                            })
                      }
                    >
                      {date ? <ClockIcon className="size-3 shrink-0" /> : null}
                      {formatMailDate(date ?? thread.date, { locale, now })}
                    </span>
                    <div className="hidden items-center group-hover/row:flex has-[[data-popup-open]]:flex">
                      <RowAction
                        label={labels.archive}
                        onClick={() => act("archive", [thread.id])}
                      >
                        <ArchiveIcon />
                      </RowAction>
                      <RowAction
                        label={labels.delete}
                        onClick={() => act("delete", [thread.id])}
                      >
                        <Trash2Icon />
                      </RowAction>
                      <RowAction
                        label={
                          thread.unread ? labels.markRead : labels.markUnread
                        }
                        onClick={() =>
                          act(thread.unread ? "read" : "unread", [thread.id])
                        }
                      >
                        {thread.unread ? <MailOpenIcon /> : <MailIcon />}
                      </RowAction>
                      {onSnooze ? (
                        <span onClick={(event) => event.stopPropagation()}>
                          <MailSnoozeMenu
                            options={snoozeOptions}
                            locale={locale}
                            title={labels.snoozeUntil}
                            onSnooze={(iso) => snooze([thread.id], iso)}
                            trigger={
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                tabIndex={-1}
                                aria-label={labels.snooze}
                                title={labels.snooze}
                              >
                                <ClockIcon />
                              </Button>
                            }
                          />
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function RowAction({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      tabIndex={-1}
      aria-label={label}
      title={label}
      onClick={(event) => {
        event.stopPropagation()
        onClick()
      }}
    >
      {children}
    </Button>
  )
}
