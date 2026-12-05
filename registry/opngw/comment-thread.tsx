"use client"

import { CheckCircle2Icon, ReplyIcon, Trash2Icon } from "lucide-react"
import * as React from "react"

import {
  type Reaction,
  ReactionBar,
  type ReactionPickerLabels,
} from "@/components/opngw/reaction-picker"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The author of a comment and a mentionable person. */
export interface CommentUser {
  /** Full name, also the mention text. */
  name: string
  /** Identifies the person (and the viewer's own comments). */
  email: string
}

/** A comment with its replies (one level deep). */
export interface ThreadComment {
  /** Stable id, passed to the callbacks. */
  id: string
  /** Who wrote it. */
  author: CommentUser
  /** ISO timestamp. */
  at: string
  /** Plain text; `@Full Name` of a known person renders as a mention. */
  body: string
  /** Emoji reactions. */
  reactions: Reaction[]
  /** Replies, oldest first (one level deep). */
  replies: ThreadComment[]
  /** Shows "(edited)". */
  edited?: boolean
}

/** The texts of the comment thread. */
export interface CommentThreadLabels {
  /** Placeholder and name of the main composer. */
  placeholder: string
  /** Placeholder and name of a reply composer. */
  replyPlaceholder: string
  /** Send button. */
  send: string
  /** Reply button. */
  reply: string
  /** Closes a reply composer. */
  cancel: string
  /** Delete button on own comments. */
  delete: string
  /** Resolve button of the thread. */
  resolve: string
  /** Note on a resolved thread. */
  resolved: string
  /** Reopens a resolved thread. */
  reopen: string
  /** After edited comments. */
  edited: string
  /** Accessible name of the mention list. */
  mentions: string
  /** Shown without comments. */
  empty: string
  /** Hint under the composer. */
  hint: string
  /** After the viewer's own name. */
  you: string
}

export const COMMENT_THREAD_LABELS: CommentThreadLabels = {
  placeholder: "Add a comment… Type @ to mention someone",
  replyPlaceholder: "Reply…",
  send: "Comment",
  reply: "Reply",
  cancel: "Cancel",
  delete: "Delete",
  resolve: "Resolve",
  resolved: "Resolved",
  reopen: "Reopen",
  edited: "edited",
  mentions: "People",
  empty: "No comments yet. Start the conversation.",
  hint: "⌘ Enter to send",
  you: "you",
}

/** Splits a body into text and mentions of the known people. */
function renderBody(body: string, people: CommentUser[]) {
  if (people.length === 0) return body
  const names = people
    .map((p) => p.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .sort((a, b) => b.length - a.length)
  const parts = body.split(new RegExp(`(@(?:${names.join("|")}))`, "g"))
  return parts.map((part, i) =>
    part.startsWith("@") && names.length ? (
      <span
        key={i}
        className="rounded bg-primary/10 px-0.5 font-medium text-primary"
      >
        {part}
      </span>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

/**
 * A text box with @mention autocomplete: typing `@` and letters lists the matching people under
 * the field; ↑ ↓ choose, Enter or Tab inserts `@Full Name`, Esc closes. ⌘/Ctrl Enter submits.
 */
export function MentionTextarea({
  people,
  value,
  onChange,
  onSubmit,
  placeholder,
  label,
  mentionsLabel = COMMENT_THREAD_LABELS.mentions,
  autoFocus,
  rows = 2,
  disabled,
  className,
}: {
  /** People who can be mentioned. */
  people: CommentUser[]
  /** The text (controlled). */
  value: string
  /** Called with the new text. */
  onChange: (value: string) => void
  /** Runs on ⌘/Ctrl Enter. */
  onSubmit?: () => void
  /** Placeholder of the box. */
  placeholder?: string
  /** Accessible name. */
  label: string
  /** Accessible name of the mention list. */
  mentionsLabel?: string
  /** Focus the box on mount. */
  autoFocus?: boolean
  /** Visible lines. */
  rows?: number
  /** Disables the box. */
  disabled?: boolean
  /** Classes for the root. */
  className?: string
}) {
  const [query, setQuery] = React.useState<string | null>(null)
  const [active, setActive] = React.useState(0)
  const listId = React.useId()
  const ref = React.useRef<HTMLTextAreaElement>(null)
  const matches =
    query === null
      ? []
      : people
          .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
          .slice(0, 6)
  const detect = (text: string, caret: number) => {
    const m = /@([\p{L} ]{0,24})$/u.exec(text.slice(0, caret))
    setQuery(m && !m[1].includes("  ") ? m[1] : null)
    setActive(0)
  }
  const insert = (person: CommentUser) => {
    const el = ref.current
    const caret = el?.selectionStart ?? value.length
    const before = value.slice(0, caret).replace(/@[\p{L} ]{0,24}$/u, "")
    const next = `${before}@${person.name} ${value.slice(caret)}`
    onChange(next)
    setQuery(null)
    requestAnimationFrame(() => {
      const pos = before.length + person.name.length + 2
      el?.focus()
      el?.setSelectionRange(pos, pos)
    })
  }
  return (
    <div className={cn("relative", className)}>
      <Textarea
        ref={ref}
        rows={rows}
        value={value}
        disabled={disabled}
        autoFocus={autoFocus}
        aria-label={label}
        placeholder={placeholder}
        role="combobox"
        aria-expanded={matches.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          matches.length ? `${listId}-${active}` : undefined
        }
        onChange={(event) => {
          onChange(event.target.value)
          detect(event.target.value, event.target.selectionStart)
        }}
        onKeyDown={(event) => {
          if (matches.length) {
            if (event.key === "ArrowDown") {
              event.preventDefault()
              setActive((active + 1) % matches.length)
              return
            }
            if (event.key === "ArrowUp") {
              event.preventDefault()
              setActive((active - 1 + matches.length) % matches.length)
              return
            }
            if (event.key === "Enter" || event.key === "Tab") {
              event.preventDefault()
              insert(matches[active])
              return
            }
            if (event.key === "Escape") {
              setQuery(null)
              return
            }
          }
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault()
            onSubmit?.()
          }
        }}
        onBlur={(event) => {
          // Pointer picks run on pointer down, before the blur, so the list can close at once.
          if (!event.currentTarget.contains(event.relatedTarget)) setQuery(null)
        }}
      />
      {matches.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          aria-label={mentionsLabel}
          className="absolute top-full left-0 z-20 mt-1 w-64 rounded-lg border bg-popover p-1 shadow-md"
        >
          {matches.map((p, i) => (
            <li
              key={p.email}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onPointerDown={(event) => {
                event.preventDefault()
                insert(p)
              }}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm",
                i === active && "bg-muted"
              )}
            >
              <UserAvatar name={p.name} email={p.email} className="size-6" />
              <span className="flex flex-col">
                <span>{p.name}</span>
                <span className="text-xs text-muted-foreground">{p.email}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** A composer: the mention field and a send button. */
function Composer({
  people,
  placeholder,
  onSend,
  onCancel,
  autoFocus,
  labels,
}: {
  people: CommentUser[]
  placeholder: string
  onSend: (body: string) => void
  onCancel?: () => void
  autoFocus?: boolean
  labels: CommentThreadLabels
}) {
  const [value, setValue] = React.useState("")
  const send = () => {
    if (!value.trim()) return
    onSend(value.trim())
    setValue("")
  }
  return (
    <div className="flex flex-col gap-2">
      <MentionTextarea
        people={people}
        value={value}
        onChange={setValue}
        onSubmit={send}
        placeholder={placeholder}
        label={placeholder}
        mentionsLabel={labels.mentions}
        autoFocus={autoFocus}
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">{labels.hint}</span>
        <div className="flex gap-2">
          {onCancel && (
            <Button size="sm" variant="ghost" onClick={onCancel}>
              {labels.cancel}
            </Button>
          )}
          <Button size="sm" disabled={!value.trim()} onClick={send}>
            {labels.send}
          </Button>
        </div>
      </div>
    </div>
  )
}

/**
 * A comment thread: comments with replies one level deep, @mentions (autocomplete while typing,
 * highlighted in the text), emoji reactions per comment, reply and delete (own comments), and a
 * resolve toggle for the whole thread. Fully controlled: the callbacks report the intent and the
 * application updates `comments`. Times are relative to `now` in the `locale`.
 */
export function CommentThread({
  comments,
  me,
  people = [],
  now,
  resolved,
  onResolvedChange,
  onAdd,
  onDelete,
  onReact,
  readOnly = false,
  locale = "en-US",
  labels: custom,
  reactionLabels,
  className,
}: {
  /** Top-level comments, oldest first. */
  comments: ThreadComment[]
  /** The viewer; their comments can be deleted. */
  me: CommentUser
  /** People who can be mentioned. */
  people?: CommentUser[]
  /** "Now" in ms for relative times (pass it for stable server renders). */
  now: number
  /** Whether the thread is resolved (dimmed, no composer). */
  resolved?: boolean
  /** Adds the resolve / reopen button. */
  onResolvedChange?: (resolved: boolean) => void
  /** `parentId` is set for replies. */
  onAdd: (body: string, parentId?: string) => void
  /** Adds delete to the viewer's own comments. */
  onDelete?: (id: string) => void
  /** Adds the reaction bar to each comment. */
  onReact?: (id: string, emoji: string) => void
  /** Shows the thread without composer, reply, delete, resolve and reaction picker. */
  readOnly?: boolean
  /** BCP 47 locale for the times. */
  locale?: string
  /** Texts; defaults to `COMMENT_THREAD_LABELS`. */
  labels?: Partial<CommentThreadLabels>
  /** Texts of the reaction bar. */
  reactionLabels?: Partial<ReactionPickerLabels>
  /** Classes for the root. */
  className?: string
}) {
  const labels = { ...COMMENT_THREAD_LABELS, ...custom }
  const [replyTo, setReplyTo] = React.useState<string | null>(null)
  const relative = new Intl.RelativeTimeFormat(locale ?? "en-US", {
    numeric: "auto",
  })
  const full = new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  })
  const ago = (iso: string) => {
    const s = (Date.parse(iso) - now) / 1000
    const abs = Math.abs(s)
    if (abs < 60) return relative.format(Math.round(s), "second")
    if (abs < 3600) return relative.format(Math.round(s / 60), "minute")
    if (abs < 86400) return relative.format(Math.round(s / 3600), "hour")
    return relative.format(Math.round(s / 86400), "day")
  }
  const known = [...people, me]
  const item = (c: ThreadComment, parent?: string) => (
    <li key={c.id} className="flex gap-3">
      <UserAvatar
        name={c.author.name}
        email={c.author.email}
        className={cn(parent ? "size-6" : "size-8")}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-medium">
            {c.author.name}
            {c.author.email === me.email && (
              <span className="font-normal text-muted-foreground">
                {" "}
                ({labels.you})
              </span>
            )}
          </span>
          <time
            dateTime={c.at}
            title={full.format(Date.parse(c.at))}
            className="text-xs text-muted-foreground"
          >
            {ago(c.at)}
          </time>
          {c.edited && (
            <span className="text-xs text-muted-foreground">
              ({labels.edited})
            </span>
          )}
        </div>
        <p className="text-sm break-words whitespace-pre-wrap">
          {renderBody(c.body, known)}
        </p>
        <div className="flex flex-wrap items-center gap-1">
          {onReact && (
            <ReactionBar
              reactions={c.reactions}
              onToggle={(emoji) => onReact(c.id, emoji)}
              disabled={readOnly}
              labels={reactionLabels}
            />
          )}
          {!parent && !resolved && !readOnly && (
            <Button
              variant="ghost"
              size="xs"
              className="text-muted-foreground"
              onClick={() => setReplyTo(replyTo === c.id ? null : c.id)}
            >
              <ReplyIcon data-icon="inline-start" />
              {labels.reply}
            </Button>
          )}
          {onDelete && !readOnly && c.author.email === me.email && (
            <Button
              variant="ghost"
              size="xs"
              className="text-muted-foreground"
              onClick={() => onDelete(c.id)}
            >
              <Trash2Icon data-icon="inline-start" />
              {labels.delete}
            </Button>
          )}
        </div>
        {c.replies.length > 0 && (
          <ul className="mt-2 flex flex-col gap-4 border-l pl-4">
            {c.replies.map((r) => item(r, c.id))}
          </ul>
        )}
        {replyTo === c.id && (
          <div className="mt-2 border-l pl-4">
            <Composer
              people={people}
              placeholder={labels.replyPlaceholder}
              autoFocus
              labels={labels}
              onCancel={() => setReplyTo(null)}
              onSend={(body) => {
                onAdd(body, c.id)
                setReplyTo(null)
              }}
            />
          </div>
        )}
      </div>
    </li>
  )
  return (
    <section
      data-slot="comment-thread"
      data-resolved={resolved || undefined}
      className={cn("flex flex-col gap-5", className)}
    >
      {(onResolvedChange || resolved) && (
        <div className="flex items-center justify-end gap-2">
          {resolved && (
            <span
              role="status"
              className="inline-flex items-center gap-1 text-xs text-success"
            >
              <CheckCircle2Icon className="size-3.5" aria-hidden />
              {labels.resolved}
            </span>
          )}
          {onResolvedChange && !readOnly && (
            <Button
              size="xs"
              variant="outline"
              onClick={() => onResolvedChange(!resolved)}
            >
              {resolved ? labels.reopen : labels.resolve}
            </Button>
          )}
        </div>
      )}
      {comments.length === 0 ? (
        <p className="text-sm text-muted-foreground">{labels.empty}</p>
      ) : (
        <ul className={cn("flex flex-col gap-6", resolved && "opacity-70")}>
          {comments.map((c) => item(c))}
        </ul>
      )}
      {!resolved && !readOnly && (
        <div className="flex gap-3 border-t pt-4">
          <UserAvatar name={me.name} email={me.email} />
          <div className="flex-1">
            <Composer
              people={people}
              placeholder={labels.placeholder}
              labels={labels}
              onSend={(body) => onAdd(body)}
            />
          </div>
        </div>
      )}
    </section>
  )
}
