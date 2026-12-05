"use client"

import { SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react"
import * as React from "react"

import { fill, type MailLabel } from "@/components/opngw/mail-shared"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/** The operators the search understands. */
export const MAIL_SEARCH_OPERATORS = [
  "from",
  "to",
  "subject",
  "label",
  "has",
  "is",
  "in",
  "before",
  "after",
] as const

export type MailSearchOperator = (typeof MAIL_SEARCH_OPERATORS)[number]

/** A parsed search: free words plus the values of each operator. */
export interface MailQuery {
  /** Free words and "quoted phrases", lower case. */
  text: string[]
  from: string[]
  to: string[]
  subject: string[]
  label: string[]
  /** `attachment`, `star`, … */
  has: string[]
  /** `unread`, `read`, `starred`, `important`, … */
  is: string[]
  /** Folder names (`inbox`, `sent`, …). */
  in: string[]
  /** `YYYY-MM-DD`, exclusive. */
  before?: string
  /** `YYYY-MM-DD`, inclusive. */
  after?: string
  /** Negated terms (`-from:ada`, `-word`); `field` is `text` for words. */
  exclude: { field: MailSearchOperator | "text"; value: string }[]
}

const TOKEN = /(-?)([a-z]+):("[^"]*"?|\S*)|(-?)"([^"]*)"?|(\S+)/gi

function unquote(value: string) {
  return value.replace(/^"|"$/g, "")
}

function normalizeDate(value: string) {
  const m = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(value)
  return m
    ? `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`
    : undefined
}

/**
 * Parses a Gmail-style query (`from:ada subject:"q4 report" has:attachment is:unread
 * label:work after:2026/11/01 -in:spam budget`) into a `MailQuery`. Unknown operators stay free
 * text; values are lower-cased.
 */
export function parseMailQuery(input: string): MailQuery {
  const query: MailQuery = {
    text: [],
    from: [],
    to: [],
    subject: [],
    label: [],
    has: [],
    is: [],
    in: [],
    exclude: [],
  }
  for (const match of input.matchAll(TOKEN)) {
    const [, neg, op, rawValue, negPhrase, phrase, word] = match
    if (op !== undefined) {
      const key = op.toLowerCase() as MailSearchOperator
      const value = unquote(rawValue ?? "")
        .trim()
        .toLowerCase()
      if (!(MAIL_SEARCH_OPERATORS as readonly string[]).includes(key)) {
        query.text.push(match[0].toLowerCase())
        continue
      }
      if (!value) continue
      if (neg) {
        query.exclude.push({ field: key, value })
      } else if (key === "before" || key === "after") {
        const date = normalizeDate(value)
        if (date) query[key] = date
      } else {
        query[key].push(value)
      }
    } else if (phrase !== undefined) {
      const value = phrase.trim().toLowerCase()
      if (!value) continue
      if (negPhrase) query.exclude.push({ field: "text", value })
      else query.text.push(value)
    } else if (word) {
      const value = word.toLowerCase()
      if (value.startsWith("-") && value.length > 1)
        query.exclude.push({ field: "text", value: value.slice(1) })
      else query.text.push(value)
    }
  }
  return query
}

const quote = (value: string) => (/\s/.test(value) ? `"${value}"` : value)

/** The query back as text, operators in a stable order. */
export function stringifyMailQuery(query: Partial<MailQuery>) {
  const parts: string[] = []
  for (const op of [
    "from",
    "to",
    "subject",
    "label",
    "has",
    "is",
    "in",
  ] as const)
    for (const v of query[op] ?? []) parts.push(`${op}:${quote(v)}`)
  if (query.after) parts.push(`after:${query.after.replace(/-/g, "/")}`)
  if (query.before) parts.push(`before:${query.before.replace(/-/g, "/")}`)
  for (const e of query.exclude ?? [])
    parts.push(
      e.field === "text"
        ? `-${quote(e.value)}`
        : `-${e.field}:${quote(e.value)}`
    )
  for (const t of query.text ?? []) parts.push(quote(t))
  return parts.join(" ")
}

/** What `matchesMailQuery` looks at; strings are searched case-insensitively. */
export interface MailQueryTarget {
  /** Sender names and addresses. */
  from: string
  /** Recipient names and addresses. */
  to: string
  subject: string
  /** Snippet or body text. */
  text: string
  /** Label ids and names. */
  labels: string[]
  /** The folder ids it is in. */
  folders: string[]
  hasAttachment?: boolean
  unread?: boolean
  starred?: boolean
  important?: boolean
  /** ISO date. */
  date: string
}

/** Whether a message or thread matches a parsed query (a client-side reference implementation). */
export function matchesMailQuery(query: MailQuery, target: MailQueryTarget) {
  const has = (hay: string, needle: string) =>
    hay.toLowerCase().includes(needle)
  const all = `${target.from} ${target.to} ${target.subject} ${target.text}`
  const labels = target.labels.map((l) => l.toLowerCase())
  const field = (name: MailSearchOperator | "text", value: string): boolean => {
    switch (name) {
      case "from":
        return has(target.from, value)
      case "to":
        return has(target.to, value)
      case "subject":
        return has(target.subject, value)
      case "label":
        return labels.some(
          (l) => l === value || l.replace(/\s+/g, "-") === value
        )
      case "in":
        return target.folders.some((f) => f.toLowerCase() === value)
      case "has":
        return value.startsWith("attachment")
          ? !!target.hasAttachment
          : value === "star"
            ? !!target.starred
            : false
      case "is":
        return value === "unread"
          ? !!target.unread
          : value === "read"
            ? !target.unread
            : value === "starred"
              ? !!target.starred
              : value === "important"
                ? !!target.important
                : false
      case "text":
        return has(all, value)
      default:
        return true
    }
  }
  for (const op of [
    "from",
    "to",
    "subject",
    "label",
    "has",
    "is",
    "in",
  ] as const)
    if (!query[op].every((v) => field(op, v))) return false
  if (!query.text.every((v) => field("text", v))) return false
  if (query.exclude.some((e) => field(e.field, e.value))) return false
  const day = target.date.slice(0, 10)
  if (query.after && day < query.after) return false
  if (query.before && day >= query.before) return false
  return true
}

export interface MailSearchLabels {
  search: string
  placeholder: string
  clear: string
  removeChip: string
  advanced: string
  suggestions: string
  from: string
  to: string
  subject: string
  words: string
  label: string
  anyLabel: string
  after: string
  before: string
  hasAttachment: string
  unread: string
  submit: string
  reset: string
  hints: Record<string, string>
}

export const MAIL_SEARCH_LABELS: MailSearchLabels = {
  search: "Search mail",
  placeholder: "Search mail",
  clear: "Clear search",
  removeChip: "Remove {chip}",
  advanced: "Show search options",
  suggestions: "Search operators",
  from: "From",
  to: "To",
  subject: "Subject",
  words: "Has the words",
  label: "Label",
  anyLabel: "Any label",
  after: "After",
  before: "Before",
  hasAttachment: "Has attachment",
  unread: "Unread only",
  submit: "Search",
  reset: "Reset",
  hints: {
    "from:": "Sender",
    "to:": "Recipient",
    "subject:": "Words in the subject",
    "label:": "Has a label",
    "has:attachment": "With attachments",
    "is:unread": "Unread",
    "is:starred": "Starred",
    "in:": "In a folder",
    "before:": "Before a date (2026/12/31)",
    "after:": "After a date (2026/01/01)",
  },
}

/** Splits a query into finished operator tokens (chips) and the rest. */
function splitChips(value: string) {
  const chips: string[] = []
  const rest: string[] = []
  for (const match of value.matchAll(TOKEN)) {
    if (
      match[2] !== undefined &&
      match[3] &&
      (MAIL_SEARCH_OPERATORS as readonly string[]).includes(
        match[2].toLowerCase()
      )
    )
      chips.push(match[0])
    else rest.push(match[0])
  }
  return { chips, text: rest.join(" ") }
}

/**
 * A mail search bar: typed operators (`from:`, `to:`, `subject:`, `has:attachment`, `is:unread`,
 * `label:`, `before:`/`after:`) turn into chips, an operator list completes them, and the
 * options popover builds a query from fields. `onSearch` gets the text and `parseMailQuery()`'s
 * result.
 */
export function MailSearch({
  defaultValue = "",
  onSearch,
  mailLabels = [],
  ref,
  labels: custom,
  className,
}: {
  defaultValue?: string
  onSearch: (query: string, parsed: MailQuery) => void
  /** Labels for `label:` completion and the options popover. */
  mailLabels?: MailLabel[]
  /** The text input, e.g. to focus it with "/". */
  ref?: React.Ref<HTMLInputElement>
  labels?: Partial<MailSearchLabels>
  className?: string
}) {
  const labels = {
    ...MAIL_SEARCH_LABELS,
    ...custom,
    hints: { ...MAIL_SEARCH_LABELS.hints, ...custom?.hints },
  }
  const id = React.useId()
  const initial = splitChips(defaultValue)
  const [chips, setChips] = React.useState(initial.chips)
  const [text, setText] = React.useState(initial.text)
  const [active, setActive] = React.useState(0)
  const [focused, setFocused] = React.useState(false)
  const [advanced, setAdvanced] = React.useState(false)
  const [form, setForm] = React.useState({
    from: "",
    to: "",
    subject: "",
    words: "",
    label: "",
    after: "",
    before: "",
    attachment: false,
    unread: false,
  })
  const input = React.useRef<HTMLInputElement | null>(null)

  const submit = (nextChips = chips, nextText = text) => {
    const value = [...nextChips, nextText.trim()].filter(Boolean).join(" ")
    onSearch(value, parseMailQuery(value))
  }

  // The word being typed, for completion.
  const word = /(\S*)$/.exec(text)?.[1] ?? ""
  const suggestions: { value: string; hint: string }[] = (() => {
    if (!word) return []
    const lower = word.toLowerCase()
    const label = /^label:(.*)$/i.exec(word)
    if (label) {
      return mailLabels
        .filter((l) => l.name.toLowerCase().startsWith(label[1].toLowerCase()))
        .map((l) => ({
          value: `label:${l.name.toLowerCase().replace(/\s+/g, "-")}`,
          hint: l.name,
        }))
    }
    return Object.entries(labels.hints)
      .filter(([op]) => op.startsWith(lower) && op !== lower)
      .map(([value, hint]) => ({ value, hint }))
  })()
  const open = focused && suggestions.length > 0
  const listId = `${id}-ops`

  const complete = (value: string) => {
    const before = text.slice(0, text.length - word.length)
    if (value.endsWith(":")) {
      setText(before + value)
    } else {
      const next = splitChips(`${before}${value} `)
      setChips([...chips, ...next.chips])
      setText(next.text)
    }
    setActive(0)
    input.current?.focus()
  }

  React.useImperativeHandle(ref, () => input.current as HTMLInputElement)

  return (
    <form
      role="search"
      aria-label={labels.search}
      onSubmit={(event) => {
        event.preventDefault()
        const next = splitChips(text)
        const all = [...chips, ...next.chips]
        setChips(all)
        setText(next.text)
        submit(all, next.text)
      }}
      className={cn("relative w-full", className)}
    >
      <div className="flex min-h-10 items-center gap-1.5 rounded-lg border bg-muted/50 px-2.5 focus-within:border-ring focus-within:bg-background focus-within:ring-3 focus-within:ring-ring/50">
        <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1">
          {chips.map((chip, i) => {
            const [op, ...rest] = chip.split(":")
            return (
              <span
                key={`${chip}-${i}`}
                className="inline-flex h-6 items-center gap-0.5 rounded-md bg-primary/10 pr-0.5 pl-1.5 text-xs"
              >
                <span className="text-muted-foreground">{op}:</span>
                <span className="max-w-40 truncate font-medium">
                  {unquote(rest.join(":"))}
                </span>
                <button
                  type="button"
                  aria-label={fill(labels.removeChip, { chip })}
                  onClick={() => {
                    const next = chips.filter((_, j) => j !== i)
                    setChips(next)
                    submit(next)
                  }}
                  className="grid size-5 place-items-center rounded hover:bg-foreground/10"
                >
                  <XIcon className="size-3" />
                </button>
              </span>
            )
          })}
          <input
            ref={input}
            role="combobox"
            aria-label={labels.search}
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open ? `${listId}-${active}` : undefined}
            autoComplete="off"
            spellCheck={false}
            value={text}
            placeholder={chips.length ? undefined : labels.placeholder}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 120)}
            onChange={(event) => {
              const value = event.target.value
              setActive(0)
              // A finished operator (followed by a space) becomes a chip.
              if (value.endsWith(" ")) {
                const next = splitChips(value)
                if (next.chips.length) {
                  setChips([...chips, ...next.chips])
                  setText(next.text ? `${next.text} ` : "")
                  return
                }
              }
              setText(value)
            }}
            onKeyDown={(event) => {
              if (open && event.key === "ArrowDown") {
                event.preventDefault()
                setActive((a) => (a + 1) % suggestions.length)
              } else if (open && event.key === "ArrowUp") {
                event.preventDefault()
                setActive(
                  (a) => (a - 1 + suggestions.length) % suggestions.length
                )
              } else if (open && event.key === "Tab") {
                event.preventDefault()
                complete(suggestions[active].value)
              } else if (event.key === "Backspace" && !text && chips.length) {
                event.preventDefault()
                setText(chips[chips.length - 1])
                setChips(chips.slice(0, -1))
              } else if (event.key === "Escape") {
                if (open) setFocused(false)
                else event.currentTarget.blur()
              }
            }}
            className="h-7 min-w-28 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        {chips.length || text ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={labels.clear}
            title={labels.clear}
            onClick={() => {
              setChips([])
              setText("")
              submit([], "")
            }}
          >
            <XIcon />
          </Button>
        ) : null}
        <Popover open={advanced} onOpenChange={setAdvanced}>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={labels.advanced}
                title={labels.advanced}
              />
            }
          >
            <SlidersHorizontalIcon />
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-[min(26rem,calc(100vw-2rem))]"
          >
            <div
              role="group"
              aria-label={labels.advanced}
              className="grid grid-cols-[7rem_1fr] items-center gap-x-3 gap-y-2 text-sm"
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  event.target instanceof HTMLInputElement
                ) {
                  event.preventDefault()
                  ;(
                    event.currentTarget.querySelector(
                      "[data-submit]"
                    ) as HTMLButtonElement | null
                  )?.click()
                }
              }}
            >
              {(["from", "to", "subject", "words"] as const).map((key) => (
                <React.Fragment key={key}>
                  <label
                    htmlFor={`${id}-${key}`}
                    className="text-muted-foreground"
                  >
                    {labels[key]}
                  </label>
                  <Input
                    id={`${id}-${key}`}
                    value={form[key]}
                    onChange={(event) =>
                      setForm((f) => ({ ...f, [key]: event.target.value }))
                    }
                  />
                </React.Fragment>
              ))}
              <label htmlFor={`${id}-label`} className="text-muted-foreground">
                {labels.label}
              </label>
              <select
                id={`${id}-label`}
                value={form.label}
                onChange={(event) =>
                  setForm((f) => ({ ...f, label: event.target.value }))
                }
                className="h-8 rounded-lg border bg-transparent px-2 text-sm dark:bg-input/30"
              >
                <option value="">{labels.anyLabel}</option>
                {mailLabels.map((l) => (
                  <option
                    key={l.id}
                    value={l.name.toLowerCase().replace(/\s+/g, "-")}
                  >
                    {l.name}
                  </option>
                ))}
              </select>
              {(["after", "before"] as const).map((key) => (
                <React.Fragment key={key}>
                  <label
                    htmlFor={`${id}-${key}`}
                    className="text-muted-foreground"
                  >
                    {labels[key]}
                  </label>
                  <Input
                    id={`${id}-${key}`}
                    type="date"
                    value={form[key]}
                    onChange={(event) =>
                      setForm((f) => ({ ...f, [key]: event.target.value }))
                    }
                  />
                </React.Fragment>
              ))}
              <span />
              <div className="flex flex-wrap gap-4 py-1">
                {(["attachment", "unread"] as const).map((key) => (
                  <label key={key} className="flex items-center gap-2">
                    <Checkbox
                      checked={form[key]}
                      onCheckedChange={(checked) =>
                        setForm((f) => ({ ...f, [key]: !!checked }))
                      }
                    />
                    {key === "attachment"
                      ? labels.hasAttachment
                      : labels.unread}
                  </label>
                ))}
              </div>
              <div className="col-span-2 flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setForm({
                      from: "",
                      to: "",
                      subject: "",
                      words: "",
                      label: "",
                      after: "",
                      before: "",
                      attachment: false,
                      unread: false,
                    })
                  }
                >
                  {labels.reset}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  data-submit
                  onClick={() => {
                    const value = stringifyMailQuery({
                      from: form.from ? [form.from.trim()] : [],
                      to: form.to ? [form.to.trim()] : [],
                      subject: form.subject ? [form.subject.trim()] : [],
                      label: form.label ? [form.label] : [],
                      has: form.attachment ? ["attachment"] : [],
                      is: form.unread ? ["unread"] : [],
                      after: form.after || undefined,
                      before: form.before || undefined,
                      text: form.words.trim()
                        ? form.words.trim().split(/\s+/)
                        : [],
                    })
                    const next = splitChips(value)
                    setChips(next.chips)
                    setText(next.text)
                    setAdvanced(false)
                    submit(next.chips, next.text)
                  }}
                >
                  <SearchIcon /> {labels.submit}
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label={labels.suggestions}
          className="absolute top-full left-0 z-50 mt-1 max-h-72 w-full max-w-sm overflow-y-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-md"
        >
          {suggestions.map((s, i) => (
            <li
              key={s.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(event) => {
                event.preventDefault()
                complete(s.value)
              }}
              onMouseMove={() => setActive(i)}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-1.5 text-sm",
                i === active && "bg-accent text-accent-foreground"
              )}
            >
              <span className="font-mono text-xs">{s.value}</span>
              <span className="text-xs text-muted-foreground">{s.hint}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </form>
  )
}
