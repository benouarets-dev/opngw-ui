"use client"

import {
  CalendarClockIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  SaveIcon,
  SendIcon,
} from "lucide-react"
import * as React from "react"

import type { Action, FormState } from "@/components/opngw/action-form"
import { ConfirmDialog } from "@/components/opngw/confirm-dialog"
import { EmailBuilder } from "@/components/opngw/email-builder"
import {
  type EmailDocument,
  type EmailMergeTag,
  renderEmailHtml,
} from "@/components/opngw/email-render"
import type { EmailTemplate } from "@/components/opngw/email-templates"
import {
  CAMPAIGN_STATUS_LABELS,
  CAMPAIGN_STATUS_TONES,
  type CampaignStatus,
  fmt,
  formatCount,
  formatNewsletterDate,
  type NewsletterList,
  type NewsletterSegment,
} from "@/components/opngw/newsletter-shared"
import { StatusBadge } from "@/components/opngw/status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/** A campaign as the editor edits it. */
export interface CampaignDraft {
  id?: string
  name: string
  subject: string
  preheader?: string
  fromName: string
  fromEmail: string
  replyTo?: string
  /** The list it goes to. */
  listId?: string
  /** An optional segment narrowing the list (or all subscribers). */
  segmentId?: string
  /** The email; an empty email when left out. */
  content?: EmailDocument
  status: CampaignStatus
  /** ISO time it is scheduled for. */
  scheduledAt?: string
  /** ISO time it was sent. */
  sentAt?: string
}

/** The texts of the campaign editor. */
export interface CampaignEditorLabels {
  name: string
  statuses: Record<CampaignStatus, string>
  details: string
  subject: string
  preheader: string
  preheaderHint: string
  fromName: string
  fromEmail: string
  replyTo: string
  replyToHint: string
  audience: string
  list: string
  chooseList: string
  segment: string
  noSegment: string
  /** `{count}`. */
  recipients: string
  content: string
  readOnly: string
  save: string
  saving: string
  saved: string
  test: string
  testEmail: string
  sendTest: string
  /** `{email}`. */
  testSent: string
  schedule: string
  date: string
  time: string
  timeZone: string
  scheduleSend: string
  scheduleMissing: string
  /** `{date}`. */
  scheduled: string
  sendNow: string
  confirmTitle: string
  /** `{count}`, `{audience}`. */
  confirmDescription: string
  confirmSend: string
  sending: string
  /** `{date}`. */
  sentAt: string
  notConfigured: string
}

export const CAMPAIGN_EDITOR_LABELS: CampaignEditorLabels = {
  name: "Campaign name",
  statuses: CAMPAIGN_STATUS_LABELS,
  details: "Details",
  subject: "Subject",
  preheader: "Preheader",
  preheaderHint: "The preview text after the subject in the inbox.",
  fromName: "From name",
  fromEmail: "From address",
  replyTo: "Reply-to",
  replyToHint: "Leave empty to receive replies at the from address.",
  audience: "Audience",
  list: "List",
  chooseList: "Choose a list",
  segment: "Segment",
  noSegment: "Everyone on the list",
  recipients: "{count} recipients",
  content: "Content",
  readOnly: "This campaign has been sent and can no longer be edited.",
  save: "Save draft",
  saving: "Saving…",
  saved: "Draft saved.",
  test: "Test email",
  testEmail: "Send a test to",
  sendTest: "Send test",
  testSent: "Test sent to {email}.",
  schedule: "Schedule",
  date: "Date",
  time: "Time",
  timeZone: "Time zone",
  scheduleSend: "Schedule",
  scheduleMissing: "Choose a date and a time.",
  scheduled: "Scheduled for {date}.",
  sendNow: "Send now",
  confirmTitle: "Send this campaign now?",
  confirmDescription:
    "It goes to {count} recipients of {audience} right away. This cannot be undone.",
  confirmSend: "Send now",
  sending: "Sending…",
  sentAt: "Sent {date}",
  notConfigured: "This action is not available.",
}

/** Time zones offered by default. */
export const CAMPAIGN_TIME_ZONES = [
  "UTC",
  "Europe/Berlin",
  "Europe/London",
  "Europe/Paris",
  "America/New_York",
  "America/Los_Angeles",
  "Asia/Tokyo",
  "Australia/Sydney",
]

type Intent = "save" | "test" | "schedule" | "send"

/** The date and time of an ISO instant in a time zone, for the schedule inputs. */
function localParts(iso: string | undefined, timeZone: string) {
  if (!iso) return { date: "", time: "" }
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return { date: "", time: "" }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .map((p) => [p.type, p.value])
  )
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  }
}

function Field({
  id,
  label,
  hint,
  children,
  className,
}: {
  id: string
  label: string
  hint?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  )
}

function Outcome({ state, success }: { state?: FormState; success: string }) {
  if (!state) return null
  const error = state.error
  const Icon = error ? CircleAlertIcon : CircleCheckIcon
  return (
    <p
      className={cn(
        "flex items-center gap-1.5 text-sm",
        error ? "text-destructive" : "text-muted-foreground"
      )}
    >
      <Icon aria-hidden className="size-4 shrink-0" />
      {error ?? success}
    </p>
  )
}

/**
 * The editor of one campaign: name, subject, preheader, sender (from name and address,
 * reply-to), audience (a list and an optional segment, with the recipient count from their
 * `count`), the content in the `EmailBuilder` (posted as JSON in `content`), a test send, a
 * schedule (date, time and time zone) or "send now" behind a confirmation that states the
 * recipient count. Sending and sent campaigns are read-only and show the rendered email.
 *
 * Every action is a Server Action (or any async function) with the `action-form` signature,
 * receiving the whole form: `saveAction` (intent `save`), `testAction` (adds `testEmail`),
 * `scheduleAction` (adds `scheduleDate`, `scheduleTime`, `timeZone`) and `sendAction`. Return
 * `{ ok: true }` or `{ error }`; the editor shows the outcome next to the button. A missing
 * action hides its button.
 */
export function CampaignEditor({
  campaign,
  lists,
  segments = [],
  recipients: recipientsProp,
  saveAction,
  testAction,
  scheduleAction,
  sendAction,
  templates,
  mergeTags,
  timeZone: defaultTimeZone = "UTC",
  timeZones = CAMPAIGN_TIME_ZONES,
  locale = "en-US",
  labels: custom,
  className,
}: {
  /** The campaign to edit. */
  campaign: CampaignDraft
  /** The lists of the audience select. */
  lists: NewsletterList[]
  /** The segments; those with a `listId` show only for that list. */
  segments?: NewsletterSegment[]
  /** The recipient count, if the server knows it better than the list or segment count. */
  recipients?: number
  /** Saves the draft. */
  saveAction?: Action
  /** Sends a test to `testEmail`. */
  testAction?: Action
  /** Schedules the send for `scheduleDate` `scheduleTime` in `timeZone`. */
  scheduleAction?: Action
  /** Sends now (after the confirmation). */
  sendAction?: Action
  /** The email builder's templates. */
  templates?: EmailTemplate[]
  /** The email builder's merge tags. */
  mergeTags?: EmailMergeTag[]
  /** The schedule's default time zone. */
  timeZone?: string
  /** The time zones of the schedule. */
  timeZones?: string[]
  /** BCP 47 locale of numbers and dates. */
  locale?: string
  /** Texts; see `CAMPAIGN_EDITOR_LABELS`. */
  labels?: Partial<CampaignEditorLabels>
  className?: string
}) {
  const labels = {
    ...CAMPAIGN_EDITOR_LABELS,
    ...custom,
    statuses: { ...CAMPAIGN_EDITOR_LABELS.statuses, ...custom?.statuses },
  }
  const id = React.useId()
  const form = React.useRef<HTMLFormElement>(null)
  const readOnly = campaign.status === "sending" || campaign.status === "sent"
  const [listId, setListId] = React.useState(campaign.listId ?? "")
  const [segmentId, setSegmentId] = React.useState(campaign.segmentId ?? "")
  const [zone, setZone] = React.useState(defaultTimeZone)
  const [pending, setPending] = React.useState<Intent | null>(null)
  const [results, setResults] = React.useState<
    Partial<Record<Intent, FormState>>
  >({})
  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const [testEmail, setTestEmail] = React.useState("")
  const [scheduleText, setScheduleText] = React.useState("")
  const initial = localParts(campaign.scheduledAt, defaultTimeZone)

  const list = lists.find((l) => l.id === listId)
  const choices = segments.filter((s) => !s.listId || s.listId === listId)
  const segment = choices.find((s) => s.id === segmentId)
  const recipients = recipientsProp ?? segment?.count ?? list?.count
  const audienceName = [list?.name, segment?.name].filter(Boolean).join(" › ")
  const actions: Record<Intent, Action | undefined> = {
    save: saveAction,
    test: testAction,
    schedule: scheduleAction,
    send: sendAction,
  }

  const run = async (intent: Intent, data: FormData) => {
    const action = actions[intent]
    if (!action) return { error: labels.notConfigured }
    data.set("intent", intent)
    setPending(intent)
    try {
      const result = await action({}, data)
      setResults((r) => ({ ...r, [intent]: result }))
      return result
    } finally {
      setPending(null)
    }
  }

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const submitter = (event.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null
    const intent = (submitter?.value ?? "save") as Intent
    const data = new FormData(event.currentTarget, submitter)
    if (intent === "test" && !testEmail.trim()) return
    if (
      intent === "schedule" &&
      (!data.get("scheduleDate") || !data.get("scheduleTime"))
    ) {
      setResults((r) => ({ ...r, schedule: { error: labels.scheduleMissing } }))
      return
    }
    if (intent === "schedule")
      setScheduleText(
        fmt(labels.scheduled, {
          date: `${String(data.get("scheduleDate"))} ${String(data.get("scheduleTime"))} (${zone})`,
        })
      )
    void run(intent, data)
  }

  const sectionClass =
    "flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4"
  const heading = "text-sm font-medium"

  return (
    <form
      ref={form}
      data-slot="campaign-editor"
      onSubmit={submit}
      aria-busy={pending !== null || undefined}
      className={cn("@container/editor flex min-w-0 flex-col gap-4", className)}
    >
      {campaign.id && <input type="hidden" name="id" value={campaign.id} />}
      <div className="flex flex-col gap-3 @2xl/editor:flex-row @2xl/editor:items-end">
        <Field id={`${id}-name`} label={labels.name} className="flex-1">
          <Input
            id={`${id}-name`}
            name="name"
            defaultValue={campaign.name}
            readOnly={readOnly}
            required
            className="font-medium"
          />
        </Field>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            tone={CAMPAIGN_STATUS_TONES[campaign.status]}
            pulse={campaign.status === "sending"}
          >
            {labels.statuses[campaign.status]}
          </StatusBadge>
          {campaign.status === "scheduled" && campaign.scheduledAt && (
            <span className="text-sm text-muted-foreground">
              {fmt(labels.scheduled, {
                date: formatNewsletterDate(
                  campaign.scheduledAt,
                  locale,
                  defaultTimeZone
                ),
              })}
            </span>
          )}
          {readOnly && campaign.sentAt && (
            <span className="text-sm text-muted-foreground">
              {fmt(labels.sentAt, {
                date: formatNewsletterDate(
                  campaign.sentAt,
                  locale,
                  defaultTimeZone
                ),
              })}
            </span>
          )}
          {!readOnly && saveAction && (
            <Button
              type="submit"
              name="intent"
              value="save"
              variant="outline"
              disabled={pending !== null}
              aria-busy={pending === "save" || undefined}
            >
              {pending === "save" ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <SaveIcon data-icon="inline-start" />
              )}
              {pending === "save" ? labels.saving : labels.save}
            </Button>
          )}
        </div>
      </div>
      <div role="status" aria-live="polite">
        {results.save && (
          <Outcome state={results.save} success={labels.saved} />
        )}
      </div>

      <fieldset
        disabled={readOnly}
        className="grid min-w-0 gap-4 @4xl/editor:grid-cols-2"
      >
        <section aria-labelledby={`${id}-details`} className={sectionClass}>
          <h3 id={`${id}-details`} className={heading}>
            {labels.details}
          </h3>
          <Field id={`${id}-subject`} label={labels.subject}>
            <Input
              id={`${id}-subject`}
              name="subject"
              defaultValue={campaign.subject}
              required
            />
          </Field>
          <Field
            id={`${id}-preheader`}
            label={labels.preheader}
            hint={labels.preheaderHint}
          >
            <Input
              id={`${id}-preheader`}
              name="preheader"
              defaultValue={campaign.preheader}
              aria-describedby={`${id}-preheader-hint`}
            />
          </Field>
          <div className="grid gap-4 @xl/editor:grid-cols-2">
            <Field id={`${id}-from-name`} label={labels.fromName}>
              <Input
                id={`${id}-from-name`}
                name="fromName"
                defaultValue={campaign.fromName}
                required
                autoComplete="organization"
              />
            </Field>
            <Field id={`${id}-from-email`} label={labels.fromEmail}>
              <Input
                id={`${id}-from-email`}
                name="fromEmail"
                type="email"
                defaultValue={campaign.fromEmail}
                required
              />
            </Field>
          </div>
          <Field
            id={`${id}-reply-to`}
            label={labels.replyTo}
            hint={labels.replyToHint}
          >
            <Input
              id={`${id}-reply-to`}
              name="replyTo"
              type="email"
              defaultValue={campaign.replyTo}
              aria-describedby={`${id}-reply-to-hint`}
            />
          </Field>
        </section>

        <div className="flex min-w-0 flex-col gap-4">
          <section aria-labelledby={`${id}-audience`} className={sectionClass}>
            <h3 id={`${id}-audience`} className={heading}>
              {labels.audience}
            </h3>
            <div className="grid gap-4 @xl/editor:grid-cols-2">
              <Field id={`${id}-list`} label={labels.list}>
                <NativeSelect
                  id={`${id}-list`}
                  name="listId"
                  required
                  value={listId}
                  onChange={(e) => {
                    setListId(e.target.value)
                    setSegmentId("")
                  }}
                  className="w-full"
                >
                  <NativeSelectOption value="" disabled>
                    {labels.chooseList}
                  </NativeSelectOption>
                  {lists.map((l) => (
                    <NativeSelectOption key={l.id} value={l.id}>
                      {l.name}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </Field>
              <Field id={`${id}-segment`} label={labels.segment}>
                <NativeSelect
                  id={`${id}-segment`}
                  name="segmentId"
                  value={segmentId}
                  onChange={(e) => setSegmentId(e.target.value)}
                  className="w-full"
                >
                  <NativeSelectOption value="">
                    {labels.noSegment}
                  </NativeSelectOption>
                  {choices.map((s) => (
                    <NativeSelectOption key={s.id} value={s.id}>
                      {s.name}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </Field>
            </div>
            {recipients !== undefined && (
              <p className="text-sm text-muted-foreground tabular-nums">
                {fmt(labels.recipients, {
                  count: formatCount(recipients, locale),
                })}
              </p>
            )}
          </section>

          {!readOnly && (testAction || scheduleAction || sendAction) && (
            <section aria-labelledby={`${id}-send`} className={sectionClass}>
              {testAction && (
                <div className="flex flex-col gap-2">
                  <h3 id={`${id}-send`} className={heading}>
                    {labels.test}
                  </h3>
                  <div className="flex flex-col gap-2 @md/editor:flex-row">
                    <Label htmlFor={`${id}-test`} className="sr-only">
                      {labels.testEmail}
                    </Label>
                    <Input
                      id={`${id}-test`}
                      name="testEmail"
                      type="email"
                      placeholder={labels.testEmail}
                      value={testEmail}
                      onChange={(e) => setTestEmail(e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      type="submit"
                      name="intent"
                      value="test"
                      variant="outline"
                      disabled={pending !== null || !testEmail.trim()}
                    >
                      {pending === "test" ? (
                        <Spinner data-icon="inline-start" />
                      ) : (
                        <SendIcon data-icon="inline-start" />
                      )}
                      {labels.sendTest}
                    </Button>
                  </div>
                  <div role="status" aria-live="polite">
                    {results.test && (
                      <Outcome
                        state={results.test}
                        success={fmt(labels.testSent, { email: testEmail })}
                      />
                    )}
                  </div>
                </div>
              )}
              {scheduleAction && (
                <div className="flex flex-col gap-2">
                  <h3 className={heading}>{labels.schedule}</h3>
                  <div className="grid gap-2 @md/editor:grid-cols-[1fr_7rem_minmax(0,1fr)_auto] @md/editor:items-end">
                    <Field id={`${id}-date`} label={labels.date}>
                      <Input
                        id={`${id}-date`}
                        name="scheduleDate"
                        type="date"
                        defaultValue={initial.date}
                      />
                    </Field>
                    <Field id={`${id}-time`} label={labels.time}>
                      <Input
                        id={`${id}-time`}
                        name="scheduleTime"
                        type="time"
                        defaultValue={initial.time}
                      />
                    </Field>
                    <Field id={`${id}-zone`} label={labels.timeZone}>
                      <NativeSelect
                        id={`${id}-zone`}
                        name="timeZone"
                        value={zone}
                        onChange={(e) => setZone(e.target.value)}
                        className="w-full"
                      >
                        {[...new Set([zone, ...timeZones])].map((z) => (
                          <NativeSelectOption key={z} value={z}>
                            {z.replace(/_/g, " ")}
                          </NativeSelectOption>
                        ))}
                      </NativeSelect>
                    </Field>
                    <Button
                      type="submit"
                      name="intent"
                      value="schedule"
                      variant="outline"
                      disabled={pending !== null}
                    >
                      {pending === "schedule" ? (
                        <Spinner data-icon="inline-start" />
                      ) : (
                        <CalendarClockIcon data-icon="inline-start" />
                      )}
                      {labels.scheduleSend}
                    </Button>
                  </div>
                  <div role="status" aria-live="polite">
                    {results.schedule && (
                      <Outcome
                        state={results.schedule}
                        success={scheduleText}
                      />
                    )}
                  </div>
                </div>
              )}
              {sendAction && (
                <div className="flex flex-col gap-2 border-t pt-4">
                  <Button
                    type="button"
                    disabled={pending !== null}
                    onClick={() => {
                      if (form.current?.reportValidity()) setConfirmOpen(true)
                    }}
                    className="self-start"
                  >
                    {pending === "send" ? (
                      <Spinner data-icon="inline-start" />
                    ) : (
                      <SendIcon data-icon="inline-start" />
                    )}
                    {pending === "send" ? labels.sending : labels.sendNow}
                  </Button>
                  <ConfirmDialog
                    open={confirmOpen}
                    onOpenChange={setConfirmOpen}
                    tone="warning"
                    title={labels.confirmTitle}
                    description={fmt(labels.confirmDescription, {
                      count:
                        recipients !== undefined
                          ? formatCount(recipients, locale)
                          : "–",
                      audience: audienceName || "–",
                    })}
                    confirmLabel={labels.confirmSend}
                    onConfirm={async () => {
                      if (!form.current) return
                      const result = await run(
                        "send",
                        new FormData(form.current)
                      )
                      if (result.error) throw new Error(result.error)
                    }}
                  />
                  <div role="status" aria-live="polite">
                    {results.send && (
                      <Outcome state={results.send} success={labels.sending} />
                    )}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </fieldset>

      <section
        aria-labelledby={`${id}-content`}
        className="flex min-w-0 flex-col gap-2"
      >
        <h3 id={`${id}-content`} className={heading}>
          {labels.content}
        </h3>
        {readOnly ? (
          <>
            <p className="text-sm text-muted-foreground">{labels.readOnly}</p>
            <iframe
              title={labels.content}
              sandbox=""
              srcDoc={renderEmailHtml(
                campaign.content ?? { version: 1, settings: {}, blocks: [] },
                { title: campaign.subject }
              )}
              className="h-[70vh] min-h-96 w-full rounded-xl border bg-white"
            />
          </>
        ) : (
          <EmailBuilder
            name="content"
            defaultValue={
              campaign.content && campaign.preheader !== undefined
                ? {
                    ...campaign.content,
                    // The campaign's preheader is the email's preheader.
                    settings: {
                      ...campaign.content.settings,
                      preheader: campaign.preheader,
                    },
                  }
                : campaign.content
            }
            templates={templates}
            mergeTags={mergeTags}
          />
        )}
      </section>
    </form>
  )
}
