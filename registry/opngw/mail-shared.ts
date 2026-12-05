// Shared types and helpers of the mail items (mailbox-nav, mail-list, mail-thread,
// mail-composer, mail-search, mail-settings, mail-shortcuts). No React components here.
import * as React from "react"

/** A mailbox address: `Ada Brandt <ada@example.com>`. */
export interface MailAddress {
  name?: string
  email: string
}

/** A user label (Gmail-style tag) with an optional CSS colour. */
export interface MailLabel {
  id: string
  name: string
  /** Any CSS colour; defaults to one of the `--chart-N` tokens by position. */
  color?: string
}

/** A file attached to a message. */
export interface MailAttachment {
  id: string
  name: string
  /** Bytes. */
  size: number
  /** MIME type, e.g. `application/pdf`. */
  type: string
  /** Where to open or download it. */
  url?: string
  /** A smaller image for the preview tile. */
  thumbnail?: string
}

/** The result of one sender authentication check. */
export type MailAuthResult =
  "pass" | "fail" | "softfail" | "neutral" | "none" | "temperror" | "permerror"

/** SPF, DKIM and DMARC as the receiving MTA recorded them (Authentication-Results). */
export interface MailAuth {
  spf?: MailAuthResult
  dkim?: MailAuthResult
  dmarc?: MailAuthResult
  /** The domain the SPF check ran for (envelope sender). */
  mailedBy?: string
  /** The DKIM `d=` domain. */
  signedBy?: string
}

/** A calendar invitation (text/calendar METHOD:REQUEST) carried by a message. */
export interface MailInvite {
  title: string
  /** ISO start and end. */
  start: string
  end: string
  allDay?: boolean
  location?: string
  organizer: MailAddress
  attendees?: (MailAddress & {
    response?: MailInviteResponse
  })[]
  /** The viewer's answer so far. */
  response?: MailInviteResponse
}

export type MailInviteResponse = "accepted" | "tentative" | "declined"

/** One message of a conversation. */
export interface MailMessage {
  id: string
  from: MailAddress
  to: MailAddress[]
  cc?: MailAddress[]
  bcc?: MailAddress[]
  replyTo?: MailAddress[]
  /** ISO date. */
  date: string
  subject?: string
  /** One line for the collapsed view; derived from `text` when missing. */
  snippet?: string
  /** The HTML body; rendered in a sandboxed frame. */
  html?: string
  /** The plain-text body, used when there is no `html`. */
  text?: string
  attachments?: MailAttachment[]
  auth?: MailAuth
  /** Set by the server's checks: shows a warning banner above the message. */
  warning?: {
    kind: "spoofing" | "phishing" | "suspicious"
    /** Why, in one sentence. */
    reason?: string
  }
  /** The List-Unsubscribe target (an https or mailto URL). */
  unsubscribe?: string
  invite?: MailInvite
  unread?: boolean
  /** A draft that is not sent yet. */
  draft?: boolean
}

/** A conversation as the message list shows it. */
export interface MailThreadSummary {
  id: string
  subject: string
  /** The latest message, one line. */
  snippet: string
  /** Senders in order; the list shows up to three. */
  participants: MailAddress[]
  /** Messages in the conversation. */
  count: number
  /** ISO date of the latest message. */
  date: string
  unread?: boolean
  starred?: boolean
  /** Gmail's importance marker. */
  important?: boolean
  /** Label ids. */
  labels?: string[]
  attachments?: boolean
  /** Has an unsent draft. */
  draft?: boolean
  /** ISO date it comes back to the inbox. */
  snoozedUntil?: string
  /** ISO date it will be sent. */
  scheduledFor?: string
}

/** The DataTransfer type of dragged messages (a JSON array of thread ids). */
export const MAIL_DRAG_TYPE = "application/x-opngw-mail-threads"

/** The thread ids of a drag, or `[]` when the drag is something else. */
export function readDraggedThreads(data: DataTransfer): string[] {
  try {
    const ids: unknown = JSON.parse(data.getData(MAIL_DRAG_TYPE) || "[]")
    return Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : []
  } catch {
    return []
  }
}

/** Whether a drag carries messages (only the types are readable during dragover). */
export function isMailDrag(data: DataTransfer) {
  return Array.from(data.types).includes(MAIL_DRAG_TYPE)
}

/** `{name}` placeholders. */
export function fill(text: string, values: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (all, key: string) =>
    key in values ? String(values[key]) : all
  )
}

/** The display name, or the local part of the address. */
export function addressName(address: MailAddress) {
  return address.name?.trim() || address.email.split("@")[0]
}

/** `Ada Brandt <ada@example.com>`. */
export function formatAddress(address: MailAddress) {
  return address.name ? `${address.name} <${address.email}>` : address.email
}

const EMAIL = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]{2,}$/

/** A plausible single address (`local@domain.tld`); the server does the real check. */
export function isEmail(value: string) {
  return EMAIL.test(value.trim())
}

/** Parses `Ada <ada@x.io>, bob@y.io` into addresses; invalid parts are dropped. */
export function parseAddresses(value: string): MailAddress[] {
  return value
    .split(/[,;\n]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part): MailAddress | undefined => {
      const angle = /^(.*)<([^>]+)>$/.exec(part)
      if (angle) {
        const email = angle[2].trim()
        const name = angle[1].trim().replace(/^"|"$/g, "")
        return isEmail(email) ? { email, ...(name ? { name } : {}) } : undefined
      }
      return isEmail(part) ? { email: part } : undefined
    })
    .filter((a): a is MailAddress => a !== undefined)
}

/** A label colour: its own, or a `--chart-N` token by position. */
export function labelColor(label: MailLabel | undefined, index: number) {
  return label?.color ?? `var(--chart-${(index % 5) + 1})`
}

/** `1.2 MB`. */
export function formatBytes(bytes: number, locale?: string) {
  const units = ["byte", "kilobyte", "megabyte", "gigabyte"] as const
  let value = bytes
  let unit = 0
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000
    unit++
  }
  return new Intl.NumberFormat(locale ?? "en-US", {
    style: "unit",
    unit: units[unit],
    unitDisplay: "short",
    maximumFractionDigits: unit === 0 ? 0 : 1,
  }).format(value)
}

/**
 * A message date the way mail clients show it: the time today, the day and month this year,
 * the full date before. Without `now` (the server render) the date is always absolute.
 */
export function formatMailDate(
  iso: string,
  {
    locale,
    now,
    style = "short",
  }: { locale?: string; now?: number | null; style?: "short" | "long" } = {}
) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  if (style === "long") {
    return new Intl.DateTimeFormat(locale ?? "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date)
  }
  if (now != null) {
    const today = new Date(now)
    if (date.toDateString() === today.toDateString()) {
      return new Intl.DateTimeFormat(locale ?? "en-US", {
        timeStyle: "short",
      }).format(date)
    }
    if (date.getFullYear() === today.getFullYear()) {
      return new Intl.DateTimeFormat(locale ?? "en-US", {
        month: "short",
        day: "numeric",
      }).format(date)
    }
  }
  return new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "short",
  }).format(date)
}

/** "3 hours ago" for a date relative to `now`. */
export function formatRelative(iso: string, now: number, locale?: string) {
  const diff = (new Date(iso).getTime() - now) / 1000
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ["second", 60],
    ["minute", 60],
    ["hour", 24],
    ["day", 7],
    ["week", 4.35],
    ["month", 12],
    ["year", Infinity],
  ]
  let value = diff
  for (const [unit, size] of steps) {
    if (Math.abs(value) < size) {
      return new Intl.RelativeTimeFormat(locale ?? "en-US", {
        numeric: "auto",
      }).format(Math.round(value), unit)
    }
    value /= size
  }
  return iso
}

// One clock for every mail item: ticks each minute while something renders dates.
let minute = 0
const subscribers = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined
function subscribeClock(onChange: () => void) {
  subscribers.add(onChange)
  if (!timer) {
    timer = setInterval(() => {
      minute = 0
      subscribers.forEach((fn) => fn())
    }, 60_000)
  }
  return () => {
    subscribers.delete(onChange)
    if (!subscribers.size && timer) {
      clearInterval(timer)
      timer = undefined
    }
  }
}
function readClock() {
  if (!minute) minute = Math.floor(Date.now() / 60_000) * 60_000
  return minute
}

/**
 * The current time to the minute, for relative dates: `null` on the server and during
 * hydration (dates render absolute there), a fixed `now` when one is given.
 */
export function useMailNow(fixed?: Date | string | number) {
  const live = React.useSyncExternalStore(subscribeClock, readClock, () => null)
  return fixed !== undefined ? new Date(fixed).getTime() : live
}

const noSubscribe = () => () => {}
/** `true` after hydration: for browser-only work such as DOMParser. */
export function useHydrated() {
  return React.useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false
  )
}

/** Whether a key press happens while typing, where single-key shortcuts must not fire. */
export function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  )
}
