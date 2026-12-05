"use client"

import * as React from "react"
import {
  CheckCircle2Icon,
  Loader2Icon,
  MailIcon,
  MessageSquareIcon,
  PencilIcon,
  PlusIcon,
  SendIcon,
  Trash2Icon,
  WebhookIcon,
  XCircleIcon,
} from "lucide-react"

import { ToneBadge } from "@/components/opngw/security-badges"
import { fillLabel } from "@/components/opngw/security-format"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** Where a notification goes. */
export type NotificationChannel = "slack" | "email" | "webhook"

/** An event a rule can react to. */
export interface NotificationEventType {
  id: string
  label: string
  description?: string
}

/** A notification rule. */
export interface NotificationRule {
  id: string
  name: string
  channel: NotificationChannel
  /** The Slack webhook URL, the email addresses (comma-separated) or the webhook URL. */
  target: string
  /** Event type ids. */
  events: string[]
  enabled: boolean
}

/** A rule as the editor saves it (no id for a new one). */
export type NotificationRuleInput = Omit<NotificationRule, "id"> & {
  id?: string
}

/** The result of a test send. */
export interface NotificationTestResult {
  ok: boolean
  message?: string
}

/** The texts of the notification rules. */
export interface SecurityNotificationsLabels {
  add: string
  channels: Record<NotificationChannel, string>
  targets: Record<NotificationChannel, string>
  placeholders: Record<NotificationChannel, string>
  toggle: string
  test: string
  testOne: string
  testing: string
  testOk: string
  testFailed: string
  edit: string
  editOne: string
  delete: string
  deleteOne: string
  empty: string
  newTitle: string
  editTitle: string
  description: string
  name: string
  channel: string
  events: string
  enabled: string
  cancel: string
  save: string
  errors: {
    name: string
    url: string
    email: string
    events: string
  }
}

export const SECURITY_NOTIFICATIONS_LABELS: SecurityNotificationsLabels = {
  add: "New notification",
  channels: { slack: "Slack", email: "Email", webhook: "Webhook" },
  targets: {
    slack: "Incoming webhook URL",
    email: "Recipients",
    webhook: "Endpoint URL",
  },
  placeholders: {
    slack: "https://hooks.slack.com/services/…",
    email: "security@example.com, oncall@example.com",
    webhook: "https://example.com/hooks/security",
  },
  toggle: "Enable {name}",
  test: "Send test",
  testOne: "Send a test notification for {name}",
  testing: "Sending…",
  testOk: "Delivered",
  testFailed: "Failed",
  edit: "Edit",
  editOne: "Edit {name}",
  delete: "Delete",
  deleteOne: "Delete {name}",
  empty: "No notification rules yet",
  newTitle: "New notification",
  editTitle: "Edit notification",
  description: "Send security events to Slack, email or your own endpoint.",
  name: "Name",
  channel: "Channel",
  events: "Events",
  enabled: "Enabled",
  cancel: "Cancel",
  save: "Save",
  errors: {
    name: "Give the rule a name.",
    url: "Enter an https:// URL.",
    email: "Enter one or more email addresses, separated by commas.",
    events: "Choose at least one event.",
  },
}

const CHANNEL_ICON = {
  slack: MessageSquareIcon,
  email: MailIcon,
  webhook: WebhookIcon,
} satisfies Record<NotificationChannel, React.ElementType>

const EMAIL = /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/

/** Validates a rule draft; returns the errors by field. */
export function validateNotificationRule(
  rule: NotificationRuleInput,
  labels: SecurityNotificationsLabels["errors"] = SECURITY_NOTIFICATIONS_LABELS.errors
) {
  const errors: Partial<Record<"name" | "target" | "events", string>> = {}
  if (!rule.name.trim()) errors.name = labels.name
  if (rule.channel === "email") {
    const list = rule.target.split(",").map((s) => s.trim())
    if (!list.length || !list.every((s) => EMAIL.test(s)))
      errors.target = labels.email
  } else {
    try {
      const url = new URL(rule.target.trim())
      if (url.protocol !== "https:") errors.target = labels.url
    } catch {
      errors.target = labels.url
    }
  }
  if (!rule.events.length) errors.events = labels.events
  return errors
}

function RuleEditor({
  initial,
  eventTypes,
  onSave,
  onCancel,
  labels,
}: {
  initial: NotificationRuleInput
  eventTypes: NotificationEventType[]
  onSave: (rule: NotificationRuleInput) => void
  onCancel: () => void
  labels: SecurityNotificationsLabels
}) {
  const id = React.useId()
  const [rule, setRule] = React.useState(initial)
  const [submitted, setSubmitted] = React.useState(false)
  const errors = validateNotificationRule(rule, labels.errors)
  const show = (k: keyof typeof errors) => (submitted ? errors[k] : undefined)
  const set = (patch: Partial<NotificationRuleInput>) =>
    setRule((r) => ({ ...r, ...patch }))
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        setSubmitted(true)
        if (Object.keys(errors).length === 0)
          onSave({
            ...rule,
            name: rule.name.trim(),
            target: rule.target.trim(),
          })
      }}
    >
      <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-name`} className="text-sm font-medium">
            {labels.name}
          </label>
          <Input
            id={`${id}-name`}
            value={rule.name}
            aria-invalid={!!show("name") || undefined}
            onChange={(e) => set({ name: e.target.value })}
          />
          {show("name") && (
            <p role="alert" className="text-xs text-destructive">
              {show("name")}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-channel`} className="text-sm font-medium">
            {labels.channel}
          </label>
          <NativeSelect
            id={`${id}-channel`}
            value={rule.channel}
            onChange={(e) =>
              set({ channel: e.target.value as NotificationChannel })
            }
          >
            {(Object.keys(labels.channels) as NotificationChannel[]).map(
              (c) => (
                <NativeSelectOption key={c} value={c}>
                  {labels.channels[c]}
                </NativeSelectOption>
              )
            )}
          </NativeSelect>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-target`} className="text-sm font-medium">
          {labels.targets[rule.channel]}
        </label>
        <Input
          id={`${id}-target`}
          value={rule.target}
          className="font-mono"
          type={rule.channel === "email" ? "text" : "url"}
          placeholder={labels.placeholders[rule.channel]}
          aria-invalid={!!show("target") || undefined}
          onChange={(e) => set({ target: e.target.value })}
        />
        {show("target") && (
          <p role="alert" className="text-xs text-destructive">
            {show("target")}
          </p>
        )}
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">{labels.events}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {eventTypes.map((t) => (
            <label
              key={t.id}
              className="flex items-start gap-2 rounded-md border p-2 text-sm"
            >
              <Checkbox
                className="mt-0.5"
                checked={rule.events.includes(t.id)}
                onCheckedChange={(on) =>
                  set({
                    events: on
                      ? [...rule.events, t.id]
                      : rule.events.filter((x) => x !== t.id),
                  })
                }
              />
              <span>
                <span className="block font-medium">{t.label}</span>
                {t.description && (
                  <span className="block text-xs text-muted-foreground">
                    {t.description}
                  </span>
                )}
              </span>
            </label>
          ))}
        </div>
        {show("events") && (
          <p role="alert" className="text-xs text-destructive">
            {show("events")}
          </p>
        )}
      </fieldset>
      <label className="inline-flex items-center gap-2 text-sm">
        <Switch
          checked={rule.enabled}
          onCheckedChange={(on) => set({ enabled: on })}
        />
        {labels.enabled}
      </label>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button type="submit">{labels.save}</Button>
      </DialogFooter>
    </form>
  )
}

/**
 * Notification rules for security events: per rule a channel (Slack, email, webhook) with its
 * target, the event types it reacts to and an enable switch, a "send test" that calls `onTest`
 * and shows the delivery result, and an editor dialog with validation (https URLs, email lists,
 * at least one event).
 */
export function SecurityNotifications({
  rules,
  eventTypes,
  onSave,
  onDelete,
  onToggle,
  onTest,
  labels: custom,
  className,
}: {
  rules: NotificationRule[]
  eventTypes: NotificationEventType[]
  onSave?: (rule: NotificationRuleInput) => void
  onDelete?: (id: string) => void
  onToggle?: (id: string, enabled: boolean) => void
  onTest?: (
    rule: NotificationRule
  ) => NotificationTestResult | Promise<NotificationTestResult>
  labels?: Partial<SecurityNotificationsLabels>
  className?: string
}) {
  const labels = { ...SECURITY_NOTIFICATIONS_LABELS, ...custom }
  const [editing, setEditing] = React.useState<NotificationRuleInput>()
  const [testing, setTesting] = React.useState<Set<string>>(new Set())
  const [results, setResults] = React.useState<
    Record<string, NotificationTestResult>
  >({})
  const eventLabel = (id: string) =>
    eventTypes.find((t) => t.id === id)?.label ?? id

  const test = async (rule: NotificationRule) => {
    if (!onTest) return
    setTesting((s) => new Set(s).add(rule.id))
    try {
      const result = await onTest(rule)
      setResults((r) => ({ ...r, [rule.id]: result }))
    } catch (e) {
      setResults((r) => ({
        ...r,
        [rule.id]: { ok: false, message: e instanceof Error ? e.message : "" },
      }))
    } finally {
      setTesting((s) => {
        const next = new Set(s)
        next.delete(rule.id)
        return next
      })
    }
  }

  return (
    <div
      data-slot="security-notifications"
      className={cn("flex flex-col gap-3", className)}
    >
      {onSave && (
        <Button
          className="self-end"
          onClick={() =>
            setEditing({
              name: "",
              channel: "slack",
              target: "",
              events: [],
              enabled: true,
            })
          }
        >
          <PlusIcon />
          {labels.add}
        </Button>
      )}
      {rules.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      )}
      <ul className="flex flex-col gap-2">
        {rules.map((r) => {
          const Icon = CHANNEL_ICON[r.channel]
          const result = results[r.id]
          const busy = testing.has(r.id)
          return (
            <li key={r.id}>
              <Card
                className={cn(
                  "flex-row flex-wrap items-center gap-3 p-4",
                  !r.enabled && "text-muted-foreground"
                )}
              >
                <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
                  <Icon className="size-4" aria-hidden />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{r.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {labels.channels[r.channel]}
                    </span>
                  </div>
                  <div className="truncate font-mono text-xs text-muted-foreground">
                    {r.target}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {r.events.map((e) => (
                      <Badge key={e} variant="secondary">
                        {eventLabel(e)}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div
                  className="flex flex-wrap items-center gap-1"
                  aria-live="polite"
                >
                  {result && !busy && (
                    <ToneBadge
                      tone={result.ok ? "success" : "danger"}
                      icon={result.ok ? CheckCircle2Icon : XCircleIcon}
                      className="max-w-72"
                    >
                      <span className="truncate" title={result.message}>
                        {result.ok ? labels.testOk : labels.testFailed}
                        {result.message ? `: ${result.message}` : ""}
                      </span>
                    </ToneBadge>
                  )}
                  {onTest && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      aria-label={fillLabel(labels.testOne, { name: r.name })}
                      onClick={() => test(r)}
                    >
                      {busy ? (
                        <Loader2Icon className="animate-spin motion-reduce:animate-none" />
                      ) : (
                        <SendIcon />
                      )}
                      {busy ? labels.testing : labels.test}
                    </Button>
                  )}
                  {onSave && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={fillLabel(labels.editOne, { name: r.name })}
                      onClick={() => setEditing(r)}
                    >
                      <PencilIcon />
                    </Button>
                  )}
                  {onDelete && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-destructive"
                      aria-label={fillLabel(labels.deleteOne, { name: r.name })}
                      onClick={() => onDelete(r.id)}
                    >
                      <Trash2Icon />
                    </Button>
                  )}
                  <Switch
                    checked={r.enabled}
                    disabled={!onToggle}
                    aria-label={fillLabel(labels.toggle, { name: r.name })}
                    onCheckedChange={(on) => onToggle?.(r.id, on)}
                  />
                </div>
              </Card>
            </li>
          )
        })}
      </ul>
      {onSave && (
        <Dialog
          open={!!editing}
          onOpenChange={(open) => !open && setEditing(undefined)}
        >
          <DialogContent className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>
                {editing?.id ? labels.editTitle : labels.newTitle}
              </DialogTitle>
              <DialogDescription>{labels.description}</DialogDescription>
            </DialogHeader>
            {editing && (
              <RuleEditor
                key={editing.id ?? "new"}
                initial={editing}
                eventTypes={eventTypes}
                labels={labels}
                onCancel={() => setEditing(undefined)}
                onSave={(rule) => {
                  onSave(rule)
                  setEditing(undefined)
                }}
              />
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
