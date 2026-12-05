"use client"

import {
  BanIcon,
  BellRingIcon,
  CheckCircle2Icon,
  CircleSlashIcon,
  ClockIcon,
  DownloadIcon,
  EyeIcon,
  FilePlusIcon,
  FileSignatureIcon,
  type LucideIcon,
  MailIcon,
  RotateCwIcon,
  SearchIcon,
  SendIcon,
  ThumbsUpIcon,
  XCircleIcon,
} from "lucide-react"
import * as React from "react"

import {
  ActivityFeed,
  type ActivityDay,
} from "@/components/opngw/activity-feed"
import type {
  SigningAuditAction,
  SigningAuditEvent,
  SigningRecipient,
} from "@/components/opngw/signed-pdf"
import {
  StepTimeline,
  type TimelineStep,
} from "@/components/opngw/step-timeline"
import { UserAvatar } from "@/components/opngw/user-avatar"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

/** Arrow keys move the checked option of a radio group (selection follows focus). */
function radioArrows(event: React.KeyboardEvent<HTMLElement>) {
  const steps: Record<string, number> = {
    ArrowRight: 1,
    ArrowDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
  }
  const step = steps[event.key]
  if (!step) return
  const radios = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(
      '[role="radio"]:not(:disabled)'
    )
  )
  const index = radios.indexOf(document.activeElement as HTMLElement)
  if (index < 0) return
  event.preventDefault()
  const next = radios[(index + step + radios.length) % radios.length]
  next.focus()
  next.click()
}

/** Where an envelope stands. */
export type EnvelopeStatus =
  | "draft"
  | "sent"
  | "viewed"
  | "partially-signed"
  | "completed"
  | "declined"
  | "expired"
  | "voided"

/** Where one recipient stands. */
export type EnvelopeRecipientStatus =
  "waiting" | "sent" | "viewed" | "signed" | "approved" | "declined" | "copied"

export interface EnvelopeRecipient extends SigningRecipient {
  status: EnvelopeRecipientStatus
  /** ISO 8601 times. */
  viewedAt?: string
  signedAt?: string
  declineReason?: string
}

/** An envelope: a document sent to recipients for signature. */
export interface Envelope {
  id: string
  title: string
  status: EnvelopeStatus
  sender: { name: string; email: string }
  /** ISO 8601 times. */
  createdAt: string
  sentAt?: string
  completedAt?: string
  expiresAt?: string
  /** Automatic reminders every `everyDays` days; `nextAt` is the next one. */
  reminders?: { everyDays: number; nextAt?: string }
  order: "sequential" | "parallel"
  recipients: EnvelopeRecipient[]
  /** The audit trail, oldest first. */
  events: SigningAuditEvent[]
  documentName?: string
  /** Why it was voided. */
  voidReason?: string
}

/** The texts of the envelope list and detail; `{done}`, `{total}`, `{n}` are filled in. */
export interface EnvelopeStatusLabels {
  list: string
  search: string
  filters: string
  all: string
  actionNeeded: string
  waiting: string
  finished: string
  empty: string
  statuses: Record<EnvelopeStatus, string>
  recipientStatuses: Record<EnvelopeRecipientStatus, string>
  roles: Record<SigningRecipient["role"], string>
  signedCount: string
  from: string
  updated: string
  remind: string
  resend: string
  void: string
  download: string
  voidTitle: string
  voidDescription: string
  voidReason: string
  voidConfirm: string
  cancel: string
  details: string
  created: string
  sent: string
  completed: string
  expires: string
  expired: string
  reminders: string
  remindersEvery: string
  remindersOff: string
  nextReminder: string
  routing: string
  sequential: string
  parallel: string
  audit: string
  actions: Record<SigningAuditAction, string>
  ip: string
  declined: string
  voided: string
}

export const ENVELOPE_STATUS_LABELS: EnvelopeStatusLabels = {
  list: "Envelopes",
  search: "Search envelopes",
  filters: "Filter by status",
  all: "All",
  actionNeeded: "Waiting for others",
  waiting: "Drafts",
  finished: "Completed",
  empty: "No envelopes match.",
  statuses: {
    draft: "Draft",
    sent: "Sent",
    viewed: "Viewed",
    "partially-signed": "Partially signed",
    completed: "Completed",
    declined: "Declined",
    expired: "Expired",
    voided: "Voided",
  },
  recipientStatuses: {
    waiting: "Waiting",
    sent: "Sent",
    viewed: "Viewed",
    signed: "Signed",
    approved: "Approved",
    declined: "Declined",
    copied: "Copy sent",
  },
  roles: {
    signer: "Signer",
    approver: "Approver",
    viewer: "Viewer",
    cc: "CC",
  },
  signedCount: "{done} of {total} signed",
  from: "From",
  updated: "Updated",
  remind: "Remind",
  resend: "Resend",
  void: "Void",
  download: "Download",
  voidTitle: "Void this envelope?",
  voidDescription:
    "Recipients can no longer open or sign it, and they are told it was voided. This cannot be undone.",
  voidReason: "Reason",
  voidConfirm: "Void envelope",
  cancel: "Cancel",
  details: "Details",
  created: "Created",
  sent: "Sent",
  completed: "Completed",
  expires: "Expires",
  expired: "Expired",
  reminders: "Reminders",
  remindersEvery: "Every {n} days",
  remindersOff: "Off",
  nextReminder: "Next reminder",
  routing: "Recipients",
  sequential: "In order",
  parallel: "All at once",
  audit: "Audit trail",
  actions: {
    created: "created the envelope",
    sent: "sent it for signature",
    opened: "opened the document",
    signed: "signed",
    approved: "approved",
    declined: "declined to sign",
    reminded: "sent a reminder",
    resent: "resent the envelope",
    completed: "completed the envelope",
    voided: "voided the envelope",
    expired: "envelope expired",
  },
  ip: "IP",
  declined: "Declined: {reason}",
  voided: "Voided: {reason}",
}

const TONE: Record<EnvelopeStatus, string> = {
  draft: "bg-muted text-muted-foreground",
  sent: "bg-info/10 text-info",
  viewed: "bg-info/10 text-info",
  "partially-signed": "bg-warning/15 text-warning",
  completed: "bg-success/15 text-success",
  declined: "bg-destructive/10 text-destructive",
  expired: "bg-muted text-muted-foreground",
  voided: "bg-muted text-muted-foreground line-through",
}

const EVENT_ICON: Record<SigningAuditAction, LucideIcon> = {
  created: FilePlusIcon,
  sent: SendIcon,
  opened: EyeIcon,
  signed: FileSignatureIcon,
  approved: ThumbsUpIcon,
  declined: XCircleIcon,
  reminded: BellRingIcon,
  resent: MailIcon,
  completed: CheckCircle2Icon,
  voided: BanIcon,
  expired: ClockIcon,
}

const EVENT_TONE: Partial<
  Record<SigningAuditAction, "success" | "warning" | "danger">
> = {
  signed: "success",
  approved: "success",
  completed: "success",
  declined: "danger",
  voided: "danger",
  expired: "warning",
  reminded: "warning",
}

/** `5 Dec 2026, 14:03 UTC`: deterministic, so server and browser render the same. */
export function formatEnvelopeTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return `${date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  })} UTC`
}

function formatDay(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}

const fills = (r: EnvelopeRecipient) =>
  r.role === "signer" || r.role === "approver"
const finishedRecipient = (r: EnvelopeRecipient) =>
  r.status === "signed" || r.status === "approved"

/** The status of an envelope as a coloured badge. */
export function EnvelopeStatusBadge({
  status,
  labels: custom,
  className,
}: {
  status: EnvelopeStatus
  labels?: Partial<EnvelopeStatusLabels>
  className?: string
}) {
  const labels = { ...ENVELOPE_STATUS_LABELS, ...custom }
  return (
    <Badge
      variant="secondary"
      className={cn("border-transparent", TONE[status], className)}
    >
      {labels.statuses[status]}
    </Badge>
  )
}

const FILTERS = {
  all: () => true,
  actionNeeded: (e: Envelope) =>
    e.status === "sent" ||
    e.status === "viewed" ||
    e.status === "partially-signed",
  waiting: (e: Envelope) => e.status === "draft",
  finished: (e: Envelope) => e.status === "completed",
} satisfies Record<string, (e: Envelope) => boolean>

/**
 * Envelopes like DocuSign's "Manage" page: search, status filters, and per envelope its status,
 * signing progress, recipients and last change. Choosing one calls `onSelect`. Prop-driven: page
 * long lists in the caller and pass one page.
 */
export function EnvelopeList({
  envelopes,
  selected,
  onSelect,
  formatTime = formatEnvelopeTime,
  footer,
  labels: custom,
  className,
}: {
  envelopes: Envelope[]
  selected?: string
  onSelect?: (envelope: Envelope) => void
  formatTime?: (iso: string) => string
  /** Below the list, e.g. pagination. */
  footer?: React.ReactNode
  labels?: Partial<EnvelopeStatusLabels>
  className?: string
}) {
  const labels = { ...ENVELOPE_STATUS_LABELS, ...custom }
  const [query, setQuery] = React.useState("")
  const [filter, setFilter] = React.useState<keyof typeof FILTERS>("all")
  const q = query.trim().toLowerCase()
  const shown = envelopes.filter(
    (e) =>
      FILTERS[filter](e) &&
      (!q ||
        e.title.toLowerCase().includes(q) ||
        e.recipients.some(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.email.toLowerCase().includes(q)
        ))
  )
  return (
    <section
      aria-label={labels.list}
      data-slot="envelope-list"
      className={cn(
        "@container/envelopes flex min-w-0 flex-col gap-3",
        className
      )}
    >
      <div className="flex flex-col gap-2">
        <div className="relative flex-1">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label={labels.search}
            placeholder={labels.search}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="pl-8"
          />
        </div>
        <div
          role="radiogroup"
          aria-label={labels.filters}
          className="flex flex-wrap gap-1"
          onKeyDown={radioArrows}
        >
          {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((key) => (
            <Button
              key={key}
              type="button"
              role="radio"
              aria-checked={filter === key}
              tabIndex={filter === key ? 0 : -1}
              size="sm"
              variant={filter === key ? "secondary" : "ghost"}
              onClick={() => setFilter(key)}
            >
              {labels[key]}
              <span className="text-xs text-muted-foreground tabular-nums">
                {envelopes.filter(FILTERS[key]).length}
              </span>
            </Button>
          ))}
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      ) : (
        <ul className="flex flex-col divide-y overflow-hidden rounded-lg border">
          {shown.map((envelope) => {
            const signers = envelope.recipients.filter(fills)
            const done = signers.filter(finishedRecipient).length
            const updated =
              envelope.events[envelope.events.length - 1]?.at ??
              envelope.createdAt
            return (
              <li key={envelope.id}>
                <button
                  type="button"
                  aria-current={selected === envelope.id || undefined}
                  onClick={() => onSelect?.(envelope)}
                  className={cn(
                    "grid w-full gap-x-4 gap-y-1 px-3 py-2.5 text-left outline-none hover:bg-muted/50 focus-visible:bg-muted @lg/envelopes:grid-cols-[1fr_auto_8.5rem]",
                    selected === envelope.id && "bg-muted"
                  )}
                >
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-sm font-medium">
                      {envelope.title}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {envelope.recipients
                        .map((r) => r.name || r.email)
                        .join(", ")}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 @lg/envelopes:flex-col @lg/envelopes:items-end @lg/envelopes:justify-center">
                    <EnvelopeStatusBadge
                      status={envelope.status}
                      labels={labels}
                    />
                    {signers.length > 0 && (
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {labels.signedCount
                          .replace("{done}", String(done))
                          .replace("{total}", String(signers.length))}
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground @lg/envelopes:self-center @lg/envelopes:text-right">
                    <span className="sr-only">{labels.updated}: </span>
                    <time dateTime={updated}>{formatTime(updated)}</time>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {footer}
    </section>
  )
}

/**
 * One envelope: status, actions (remind, resend, void with a reason, download), dates with
 * expiry and reminder schedule, the recipients in routing order with their status, and the
 * audit trail — created, sent, opened (with IP and user agent), signed, completed.
 */
export function EnvelopeDetail({
  envelope,
  onRemind,
  onResend,
  onVoid,
  onDownload,
  recipientActions,
  formatTime = formatEnvelopeTime,
  labels: custom,
  className,
}: {
  envelope: Envelope
  onRemind?: (envelope: Envelope) => void
  onResend?: (envelope: Envelope) => void
  onVoid?: (envelope: Envelope, reason: string) => void
  onDownload?: (envelope: Envelope) => void
  /** Extra controls per recipient, e.g. "Copy signing link". */
  recipientActions?: (recipient: EnvelopeRecipient) => React.ReactNode
  formatTime?: (iso: string) => string
  labels?: Partial<EnvelopeStatusLabels>
  className?: string
}) {
  const labels = { ...ENVELOPE_STATUS_LABELS, ...custom }
  const uid = React.useId()
  const [voiding, setVoiding] = React.useState(false)
  const [reason, setReason] = React.useState("")
  const open =
    envelope.status === "sent" ||
    envelope.status === "viewed" ||
    envelope.status === "partially-signed"

  const firstOpen = envelope.recipients.findIndex(
    (r) => fills(r) && !finishedRecipient(r) && r.status !== "declined"
  )
  const steps: TimelineStep[] = envelope.recipients.map((r, i) => {
    const state: TimelineStep["state"] =
      finishedRecipient(r) || r.status === "copied"
        ? "done"
        : r.status === "declined"
          ? "failed"
          : !open
            ? "pending"
            : envelope.order === "parallel" || i === firstOpen
              ? "waiting"
              : "pending"
    const time = r.signedAt ?? r.viewedAt
    return {
      id: r.id,
      state,
      title: (
        <span className="flex items-center gap-2">
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full"
            style={{ background: r.color }}
          />
          <span>{r.name || r.email}</span>
          <span className="text-xs font-normal text-muted-foreground">
            {labels.roles[r.role]}
          </span>
        </span>
      ),
      time: time ? <time dateTime={time}>{formatTime(time)}</time> : undefined,
      detail: (
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>{r.email}</span>
          <span aria-hidden>·</span>
          <span>{labels.recipientStatuses[r.status]}</span>
          {r.declineReason && (
            <span className="w-full text-destructive">
              {labels.declined.replace("{reason}", r.declineReason)}
            </span>
          )}
          {recipientActions?.(r)}
        </span>
      ),
    }
  })

  const days: ActivityDay[] = []
  for (const event of [...envelope.events].reverse()) {
    const label = formatDay(event.at)
    let day = days.find((d) => d.label === label)
    if (!day) days.push((day = { label, events: [] }))
    const meta = [
      event.ip && `${labels.ip} ${event.ip}`,
      event.userAgent,
    ].filter(Boolean)
    day.events.push({
      id: event.id,
      actor: event.actor ?? envelope.sender,
      action: labels.actions[event.action],
      time: formatTime(event.at),
      timestamp: event.at,
      icon: EVENT_ICON[event.action],
      tone: EVENT_TONE[event.action],
      detail:
        event.detail || meta.length ? (
          <span className="flex flex-col gap-0.5">
            {event.detail && <span>{event.detail}</span>}
            {meta.length > 0 && (
              <span className="font-mono text-xs break-all text-muted-foreground">
                {meta.join(" · ")}
              </span>
            )}
          </span>
        ) : undefined,
    })
  }

  const signers = envelope.recipients.filter(fills)
  const done = signers.filter(finishedRecipient).length
  const facts: [string, React.ReactNode][] = [
    [labels.from, `${envelope.sender.name} <${envelope.sender.email}>`],
    [
      labels.created,
      <time key="c" dateTime={envelope.createdAt}>
        {formatTime(envelope.createdAt)}
      </time>,
    ],
    ...(envelope.sentAt
      ? [
          [
            labels.sent,
            <time key="s" dateTime={envelope.sentAt}>
              {formatTime(envelope.sentAt)}
            </time>,
          ] as [string, React.ReactNode],
        ]
      : []),
    ...(envelope.completedAt
      ? [
          [
            labels.completed,
            <time key="d" dateTime={envelope.completedAt}>
              {formatTime(envelope.completedAt)}
            </time>,
          ] as [string, React.ReactNode],
        ]
      : []),
    ...(envelope.expiresAt
      ? [
          [
            envelope.status === "expired" ? labels.expired : labels.expires,
            <time key="e" dateTime={envelope.expiresAt}>
              {formatTime(envelope.expiresAt)}
            </time>,
          ] as [string, React.ReactNode],
        ]
      : []),
    [
      labels.reminders,
      envelope.reminders
        ? labels.remindersEvery.replace(
            "{n}",
            String(envelope.reminders.everyDays)
          )
        : labels.remindersOff,
    ],
    ...(open && envelope.reminders?.nextAt
      ? [
          [
            labels.nextReminder,
            <time key="n" dateTime={envelope.reminders.nextAt}>
              {formatTime(envelope.reminders.nextAt)}
            </time>,
          ] as [string, React.ReactNode],
        ]
      : []),
  ]

  return (
    <article
      data-slot="envelope-detail"
      aria-labelledby={`${uid}-title`}
      className={cn(
        "@container/envelope flex min-w-0 flex-col gap-6",
        className
      )}
    >
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <h2 id={`${uid}-title`} className="text-lg font-semibold">
              {envelope.title}
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <EnvelopeStatusBadge status={envelope.status} labels={labels} />
              {signers.length > 0 && (
                <span className="tabular-nums">
                  {labels.signedCount
                    .replace("{done}", String(done))
                    .replace("{total}", String(signers.length))}
                </span>
              )}
              {envelope.documentName && (
                <span className="truncate">{envelope.documentName}</span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {open && onRemind && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onRemind(envelope)}
              >
                <BellRingIcon aria-hidden /> {labels.remind}
              </Button>
            )}
            {(open || envelope.status === "expired") && onResend && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onResend(envelope)}
              >
                <RotateCwIcon aria-hidden /> {labels.resend}
              </Button>
            )}
            {onDownload && envelope.status !== "draft" && (
              <Button
                type="button"
                variant={
                  envelope.status === "completed" ? "default" : "outline"
                }
                size="sm"
                onClick={() => onDownload(envelope)}
              >
                <DownloadIcon aria-hidden /> {labels.download}
              </Button>
            )}
            {open && onVoid && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setVoiding(true)}
              >
                <CircleSlashIcon aria-hidden /> {labels.void}
              </Button>
            )}
          </div>
        </div>
        {envelope.voidReason && (
          <p className="text-sm text-muted-foreground">
            {labels.voided.replace("{reason}", envelope.voidReason)}
          </p>
        )}
      </header>

      <div className="grid gap-6 @3xl/envelope:grid-cols-[1fr_18rem]">
        <section
          aria-labelledby={`${uid}-routing`}
          className="flex min-w-0 flex-col gap-3"
        >
          <h3
            id={`${uid}-routing`}
            className="flex items-center gap-2 text-sm font-semibold"
          >
            {labels.routing}
            <span className="text-xs font-normal text-muted-foreground">
              {envelope.order === "sequential"
                ? labels.sequential
                : labels.parallel}
            </span>
          </h3>
          <StepTimeline
            steps={steps}
            label={labels.routing}
            labels={{
              states: {
                done: labels.recipientStatuses.signed,
                running: labels.recipientStatuses.sent,
                waiting: labels.recipientStatuses.sent,
                retrying: labels.recipientStatuses.sent,
                failed: labels.recipientStatuses.declined,
                pending: labels.recipientStatuses.waiting,
              },
            }}
          />
        </section>
        <section
          aria-labelledby={`${uid}-details`}
          className="flex flex-col gap-2"
        >
          <h3 id={`${uid}-details`} className="text-sm font-semibold">
            {labels.details}
          </h3>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
            {facts.map(([key, value]) => (
              <React.Fragment key={key}>
                <dt className="text-muted-foreground">{key}</dt>
                <dd className="min-w-0 break-words">{value}</dd>
              </React.Fragment>
            ))}
          </dl>
          <div className="mt-2 flex -space-x-1.5">
            {envelope.recipients.map((r) => (
              <UserAvatar
                key={r.id}
                name={r.name || r.email}
                email={r.email}
                className="size-7 ring-2 ring-background"
              />
            ))}
          </div>
        </section>
      </div>

      <section aria-labelledby={`${uid}-audit`} className="flex flex-col gap-3">
        <h3 id={`${uid}-audit`} className="text-sm font-semibold">
          {labels.audit}
        </h3>
        <ActivityFeed days={days} />
      </section>

      <AlertDialog open={voiding} onOpenChange={setVoiding}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{labels.voidTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {labels.voidDescription}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${uid}-void`}>{labels.voidReason}</Label>
            <Input
              id={`${uid}-void`}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>{labels.cancel}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={!reason.trim()}
              onClick={() => {
                onVoid?.(envelope, reason.trim())
                setReason("")
                setVoiding(false)
              }}
            >
              {labels.voidConfirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  )
}
