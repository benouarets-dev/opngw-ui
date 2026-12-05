"use client"

import {
  CheckIcon,
  CircleAlertIcon,
  ClockIcon,
  PlusIcon,
  StarIcon,
  Trash2Icon,
} from "lucide-react"
import * as React from "react"

import { fill } from "@/components/opngw/mail-shared"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const select =
  "h-8 min-w-0 rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"

const newId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 10)}`

/* ------------------------------------------------------------------------------------------
 * Signatures
 * ---------------------------------------------------------------------------------------- */

/** A signature; `html` is what the composer appends below "-- ". */
export interface MailSignatureSetting {
  id: string
  name: string
  html: string
}

export interface MailSignaturesEditorLabels {
  title: string
  add: string
  name: string
  body: string
  bodyHint: string
  remove: string
  newSignature: string
  defaultNew: string
  defaultReply: string
  none: string
  preview: string
  empty: string
}

export const MAIL_SIGNATURES_EDITOR_LABELS: MailSignaturesEditorLabels = {
  title: "Signatures",
  add: "New signature",
  name: "Name",
  body: "Signature",
  bodyHint: "Plain text; links and line breaks are kept.",
  remove: "Delete signature",
  newSignature: "Untitled signature",
  defaultNew: "For new messages",
  defaultReply: "For replies and forwards",
  none: "No signature",
  preview: "Preview",
  empty: "No signatures yet.",
}

function textToHtml(text: string) {
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
  return escaped
    .replace(
      /(https?:\/\/[^\s<]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    )
    .replace(/\n/g, "<br>")
}
function htmlToText(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
}

/**
 * Signatures: a list to pick from, a name and a body for the picked one with a live preview,
 * and which signature new messages and replies start with.
 */
export function MailSignaturesEditor({
  signatures,
  onChange,
  defaults = {},
  onDefaultsChange,
  labels: custom,
  className,
}: {
  signatures: MailSignatureSetting[]
  onChange: (signatures: MailSignatureSetting[]) => void
  defaults?: { new?: string; reply?: string }
  onDefaultsChange?: (defaults: { new?: string; reply?: string }) => void
  labels?: Partial<MailSignaturesEditorLabels>
  className?: string
}) {
  const labels = { ...MAIL_SIGNATURES_EDITOR_LABELS, ...custom }
  const id = React.useId()
  const [selected, setSelected] = React.useState<string | undefined>(
    signatures[0]?.id
  )
  const current = signatures.find((s) => s.id === selected) ?? signatures[0]
  const patch = (p: Partial<MailSignatureSetting>) =>
    current &&
    onChange(signatures.map((s) => (s.id === current.id ? { ...s, ...p } : s)))
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 id={`${id}-title`} className="font-medium">
          {labels.title}
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const s = { id: newId("sig"), name: labels.newSignature, html: "" }
            onChange([...signatures, s])
            setSelected(s.id)
          }}
        >
          <PlusIcon /> {labels.add}
        </Button>
      </div>
      {signatures.length === 0 ? (
        <p className="text-sm text-muted-foreground">{labels.empty}</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-[12rem_1fr]">
          <ul
            role="listbox"
            aria-label={labels.title}
            className="flex flex-col gap-0.5 md:border-r md:pr-3"
          >
            {signatures.map((s) => (
              <li
                key={s.id}
                role="option"
                aria-selected={s.id === current?.id}
                tabIndex={0}
                onClick={() => setSelected(s.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault()
                    setSelected(s.id)
                  }
                }}
                className={cn(
                  "cursor-pointer truncate rounded-md px-2 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  s.id === current?.id
                    ? "bg-accent font-medium text-accent-foreground"
                    : "hover:bg-muted"
                )}
              >
                {s.name}
              </li>
            ))}
          </ul>
          {current ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-end gap-2">
                <div className="flex flex-1 flex-col gap-1.5">
                  <label htmlFor={`${id}-name`} className="text-sm font-medium">
                    {labels.name}
                  </label>
                  <Input
                    id={`${id}-name`}
                    value={current.name}
                    onChange={(event) => patch({ name: event.target.value })}
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={labels.remove}
                  title={labels.remove}
                  onClick={() => {
                    onChange(signatures.filter((s) => s.id !== current.id))
                    setSelected(undefined)
                  }}
                >
                  <Trash2Icon />
                </Button>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`${id}-body`} className="text-sm font-medium">
                  {labels.body}
                </label>
                <Textarea
                  id={`${id}-body`}
                  rows={5}
                  value={htmlToText(current.html)}
                  aria-describedby={`${id}-hint`}
                  onChange={(event) =>
                    patch({ html: textToHtml(event.target.value) })
                  }
                />
                <p id={`${id}-hint`} className="text-xs text-muted-foreground">
                  {labels.bodyHint}
                </p>
              </div>
              <div className="rounded-lg border bg-muted/30 p-3 text-sm">
                <p className="mb-1 text-xs text-muted-foreground">
                  {labels.preview}
                </p>
                <div
                  className="text-muted-foreground [&_a]:text-primary [&_a]:underline"
                  // Built by textToHtml from escaped text.
                  dangerouslySetInnerHTML={{ __html: `-- <br>${current.html}` }}
                />
              </div>
            </div>
          ) : null}
        </div>
      )}
      {onDefaultsChange ? (
        <div className="grid gap-3 border-t pt-4 sm:grid-cols-2">
          {(["new", "reply"] as const).map((key) => (
            <label key={key} className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium">
                {key === "new" ? labels.defaultNew : labels.defaultReply}
              </span>
              <select
                className={select}
                value={defaults[key] ?? ""}
                onChange={(event) =>
                  onDefaultsChange({ ...defaults, [key]: event.target.value })
                }
              >
                <option value="">{labels.none}</option>
                {signatures.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      ) : null}
    </section>
  )
}

/* ------------------------------------------------------------------------------------------
 * Filters
 * ---------------------------------------------------------------------------------------- */

export type MailRuleField =
  "from" | "to" | "subject" | "body" | "hasAttachment" | "listId"
export type MailRuleOperator = "contains" | "notContains" | "is" | "matches"
export type MailRuleActionKind =
  | "move"
  | "label"
  | "forward"
  | "markRead"
  | "star"
  | "archive"
  | "delete"
  | "neverSpam"

export interface MailRuleCondition {
  id: string
  field: MailRuleField
  operator: MailRuleOperator
  value: string
}

export interface MailRuleAction {
  id: string
  kind: MailRuleActionKind
  /** Folder id, label id or forwarding address. */
  value?: string
}

/** "When … then …". */
export interface MailRule {
  id: string
  name: string
  enabled: boolean
  /** All conditions must match, or any. */
  match: "all" | "any"
  conditions: MailRuleCondition[]
  actions: MailRuleAction[]
  /** Stop evaluating later rules. */
  stop?: boolean
}

export interface MailFiltersBuilderLabels {
  title: string
  add: string
  newRule: string
  name: string
  enabled: string
  when: string
  matchAll: string
  matchAny: string
  then: string
  addCondition: string
  addAction: string
  removeCondition: string
  removeAction: string
  removeRule: string
  stop: string
  value: string
  chooseFolder: string
  chooseLabel: string
  forwardTo: string
  empty: string
  fields: Record<MailRuleField, string>
  operators: Record<MailRuleOperator, string>
  actions: Record<MailRuleActionKind, string>
}

export const MAIL_FILTERS_BUILDER_LABELS: MailFiltersBuilderLabels = {
  title: "Filters and rules",
  add: "New rule",
  newRule: "Untitled rule",
  name: "Rule name",
  enabled: "Enabled",
  when: "When",
  matchAll: "all of these match",
  matchAny: "any of these match",
  then: "Then",
  addCondition: "Add condition",
  addAction: "Add action",
  removeCondition: "Remove condition",
  removeAction: "Remove action",
  removeRule: "Delete rule",
  stop: "Stop processing more rules",
  value: "Value",
  chooseFolder: "Choose a folder",
  chooseLabel: "Choose a label",
  forwardTo: "Forward to address",
  empty: "No rules yet. Rules run on new mail as it arrives.",
  fields: {
    from: "From",
    to: "To or Cc",
    subject: "Subject",
    body: "Body",
    hasAttachment: "Has attachment",
    listId: "Mailing list",
  },
  operators: {
    contains: "contains",
    notContains: "does not contain",
    is: "is",
    matches: "matches (regex)",
  },
  actions: {
    move: "Move to folder",
    label: "Apply label",
    forward: "Forward to",
    markRead: "Mark as read",
    star: "Star it",
    archive: "Skip the inbox",
    delete: "Delete it",
    neverSpam: "Never send to spam",
  },
}

/**
 * A rules builder: each rule has conditions (field, operator, value; all or any) and actions
 * (move to folder, apply label, forward, mark read, star, archive, delete, never spam), can be
 * switched off and can stop later rules.
 */
export function MailFiltersBuilder({
  rules,
  onChange,
  folders = [],
  mailLabels = [],
  labels: custom,
  className,
}: {
  rules: MailRule[]
  onChange: (rules: MailRule[]) => void
  /** Targets for "Move to folder". */
  folders?: { id: string; name: string }[]
  /** Targets for "Apply label". */
  mailLabels?: { id: string; name: string }[]
  labels?: Partial<MailFiltersBuilderLabels>
  className?: string
}) {
  const labels = {
    ...MAIL_FILTERS_BUILDER_LABELS,
    ...custom,
    fields: { ...MAIL_FILTERS_BUILDER_LABELS.fields, ...custom?.fields },
    operators: {
      ...MAIL_FILTERS_BUILDER_LABELS.operators,
      ...custom?.operators,
    },
    actions: { ...MAIL_FILTERS_BUILDER_LABELS.actions, ...custom?.actions },
  }
  const id = React.useId()
  const update = (ruleId: string, p: Partial<MailRule>) =>
    onChange(rules.map((r) => (r.id === ruleId ? { ...r, ...p } : r)))

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 id={`${id}-title`} className="font-medium">
          {labels.title}
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            onChange([
              ...rules,
              {
                id: newId("rule"),
                name: labels.newRule,
                enabled: true,
                match: "all",
                conditions: [
                  {
                    id: newId("c"),
                    field: "from",
                    operator: "contains",
                    value: "",
                  },
                ],
                actions: [{ id: newId("a"), kind: "label" }],
              },
            ])
          }
        >
          <PlusIcon /> {labels.add}
        </Button>
      </div>
      {rules.length === 0 ? (
        <p className="text-sm text-muted-foreground">{labels.empty}</p>
      ) : null}
      <ol className="flex flex-col gap-3">
        {rules.map((rule) => (
          <li
            key={rule.id}
            className={cn(
              "flex flex-col gap-3 rounded-lg border p-3",
              !rule.enabled && "opacity-60"
            )}
          >
            <div className="flex items-center gap-2">
              <Input
                aria-label={labels.name}
                value={rule.name}
                onChange={(event) =>
                  update(rule.id, { name: event.target.value })
                }
                className="h-8 flex-1 font-medium"
              />
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={rule.enabled}
                  onCheckedChange={(enabled) => update(rule.id, { enabled })}
                />
                <span className="sr-only sm:not-sr-only">{labels.enabled}</span>
              </label>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={labels.removeRule}
                title={labels.removeRule}
                onClick={() => onChange(rules.filter((r) => r.id !== rule.id))}
              >
                <Trash2Icon />
              </Button>
            </div>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium">{labels.when}</span>
                <select
                  className={select}
                  aria-label={labels.when}
                  value={rule.match}
                  onChange={(event) =>
                    update(rule.id, {
                      match: event.target.value as MailRule["match"],
                    })
                  }
                >
                  <option value="all">{labels.matchAll}</option>
                  <option value="any">{labels.matchAny}</option>
                </select>
              </legend>
              {rule.conditions.map((c) => {
                const set = (p: Partial<MailRuleCondition>) =>
                  update(rule.id, {
                    conditions: rule.conditions.map((x) =>
                      x.id === c.id ? { ...x, ...p } : x
                    ),
                  })
                return (
                  <div key={c.id} className="flex flex-wrap items-center gap-2">
                    <select
                      className={select}
                      aria-label={labels.fields[c.field]}
                      value={c.field}
                      onChange={(event) =>
                        set({ field: event.target.value as MailRuleField })
                      }
                    >
                      {(Object.keys(labels.fields) as MailRuleField[]).map(
                        (f) => (
                          <option key={f} value={f}>
                            {labels.fields[f]}
                          </option>
                        )
                      )}
                    </select>
                    {c.field !== "hasAttachment" ? (
                      <>
                        <select
                          className={select}
                          aria-label={labels.operators[c.operator]}
                          value={c.operator}
                          onChange={(event) =>
                            set({
                              operator: event.target.value as MailRuleOperator,
                            })
                          }
                        >
                          {(
                            Object.keys(labels.operators) as MailRuleOperator[]
                          ).map((o) => (
                            <option key={o} value={o}>
                              {labels.operators[o]}
                            </option>
                          ))}
                        </select>
                        <Input
                          aria-label={labels.value}
                          value={c.value}
                          onChange={(event) =>
                            set({ value: event.target.value })
                          }
                          className="h-8 min-w-40 flex-1"
                        />
                      </>
                    ) : null}
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={labels.removeCondition}
                      title={labels.removeCondition}
                      disabled={rule.conditions.length < 2}
                      onClick={() =>
                        update(rule.id, {
                          conditions: rule.conditions.filter(
                            (x) => x.id !== c.id
                          ),
                        })
                      }
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                )
              })}
              <Button
                variant="ghost"
                size="sm"
                className="w-fit"
                onClick={() =>
                  update(rule.id, {
                    conditions: [
                      ...rule.conditions,
                      {
                        id: newId("c"),
                        field: "subject",
                        operator: "contains",
                        value: "",
                      },
                    ],
                  })
                }
              >
                <PlusIcon /> {labels.addCondition}
              </Button>
            </fieldset>
            <fieldset className="flex flex-col gap-2 border-t pt-3">
              <legend className="mb-2 text-sm font-medium">
                {labels.then}
              </legend>
              {rule.actions.map((a) => {
                const set = (p: Partial<MailRuleAction>) =>
                  update(rule.id, {
                    actions: rule.actions.map((x) =>
                      x.id === a.id ? { ...x, ...p } : x
                    ),
                  })
                return (
                  <div key={a.id} className="flex flex-wrap items-center gap-2">
                    <select
                      className={select}
                      aria-label={labels.actions[a.kind]}
                      value={a.kind}
                      onChange={(event) =>
                        set({
                          kind: event.target.value as MailRuleActionKind,
                          value: undefined,
                        })
                      }
                    >
                      {(
                        Object.keys(labels.actions) as MailRuleActionKind[]
                      ).map((k) => (
                        <option key={k} value={k}>
                          {labels.actions[k]}
                        </option>
                      ))}
                    </select>
                    {a.kind === "move" || a.kind === "label" ? (
                      <select
                        className={cn(select, "flex-1")}
                        aria-label={
                          a.kind === "move"
                            ? labels.chooseFolder
                            : labels.chooseLabel
                        }
                        value={a.value ?? ""}
                        onChange={(event) => set({ value: event.target.value })}
                      >
                        <option value="" disabled>
                          {a.kind === "move"
                            ? labels.chooseFolder
                            : labels.chooseLabel}
                        </option>
                        {(a.kind === "move" ? folders : mailLabels).map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    ) : a.kind === "forward" ? (
                      <Input
                        type="email"
                        aria-label={labels.forwardTo}
                        placeholder={labels.forwardTo}
                        value={a.value ?? ""}
                        onChange={(event) => set({ value: event.target.value })}
                        className="h-8 min-w-40 flex-1"
                      />
                    ) : null}
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={labels.removeAction}
                      title={labels.removeAction}
                      disabled={rule.actions.length < 2}
                      onClick={() =>
                        update(rule.id, {
                          actions: rule.actions.filter((x) => x.id !== a.id),
                        })
                      }
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                )
              })}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    update(rule.id, {
                      actions: [
                        ...rule.actions,
                        { id: newId("a"), kind: "markRead" },
                      ],
                    })
                  }
                >
                  <PlusIcon /> {labels.addAction}
                </Button>
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Switch
                    size="sm"
                    checked={!!rule.stop}
                    onCheckedChange={(stop) => update(rule.id, { stop })}
                  />
                  {labels.stop}
                </label>
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* ------------------------------------------------------------------------------------------
 * Vacation responder
 * ---------------------------------------------------------------------------------------- */

export interface MailVacationSettings {
  enabled: boolean
  /** `YYYY-MM-DD`. */
  start?: string
  end?: string
  subject: string
  message: string
  /** Only answer people in the contacts. */
  contactsOnly?: boolean
  /** Days between two answers to the same sender. */
  interval?: number
}

export interface MailVacationResponderLabels {
  title: string
  description: string
  enabled: string
  start: string
  end: string
  subject: string
  message: string
  contactsOnly: string
  interval: string
  active: string
  scheduled: string
  off: string
}

export const MAIL_VACATION_RESPONDER_LABELS: MailVacationResponderLabels = {
  title: "Vacation responder",
  description: "Answers incoming mail automatically while you are away.",
  enabled: "Vacation responder on",
  start: "First day",
  end: "Last day (optional)",
  subject: "Subject",
  message: "Message",
  contactsOnly: "Only send to people in my contacts",
  interval: "Answer each sender at most every {days} days",
  active: "On",
  scheduled: "Scheduled",
  off: "Off",
}

/** The out-of-office answer: on/off, date range, subject, message, who gets it. */
export function MailVacationResponder({
  value,
  onChange,
  today,
  labels: custom,
  className,
}: {
  value: MailVacationSettings
  onChange: (value: MailVacationSettings) => void
  /** `YYYY-MM-DD`; tells "On" from "Scheduled". */
  today?: string
  labels?: Partial<MailVacationResponderLabels>
  className?: string
}) {
  const labels = { ...MAIL_VACATION_RESPONDER_LABELS, ...custom }
  const id = React.useId()
  const set = (p: Partial<MailVacationSettings>) => onChange({ ...value, ...p })
  const state = !value.enabled
    ? "off"
    : today && value.start && value.start > today
      ? "scheduled"
      : "active"
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3
            id={`${id}-title`}
            className="flex items-center gap-2 font-medium"
          >
            {labels.title}
            <Badge
              variant={state === "off" ? "outline" : "secondary"}
              className={cn(
                state === "active" &&
                  "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
              )}
            >
              {state === "scheduled" ? <ClockIcon /> : null}
              {labels[state]}
            </Badge>
          </h3>
          <p className="text-sm text-muted-foreground">{labels.description}</p>
        </div>
        <Switch
          aria-label={labels.enabled}
          checked={value.enabled}
          onCheckedChange={(enabled) => set({ enabled })}
        />
      </div>
      <fieldset
        disabled={!value.enabled}
        className="grid gap-3 disabled:opacity-60 sm:grid-cols-2"
      >
        {(["start", "end"] as const).map((key) => (
          <label key={key} className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium">{labels[key]}</span>
            <Input
              type="date"
              value={value[key] ?? ""}
              min={key === "end" ? value.start : undefined}
              onChange={(event) =>
                set({ [key]: event.target.value || undefined })
              }
            />
          </label>
        ))}
        <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
          <span className="font-medium">{labels.subject}</span>
          <Input
            value={value.subject}
            onChange={(event) => set({ subject: event.target.value })}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
          <span className="font-medium">{labels.message}</span>
          <Textarea
            rows={5}
            value={value.message}
            onChange={(event) => set({ message: event.target.value })}
          />
        </label>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <Switch
            size="sm"
            checked={!!value.contactsOnly}
            onCheckedChange={(contactsOnly) => set({ contactsOnly })}
          />
          {labels.contactsOnly}
        </label>
        <label className="flex flex-wrap items-center gap-2 text-sm sm:col-span-2">
          <span>{labels.interval.split("{days}")[0]}</span>
          <Input
            type="number"
            min={1}
            max={30}
            aria-label={fill(labels.interval, { days: value.interval ?? 4 })}
            value={value.interval ?? 4}
            onChange={(event) =>
              set({ interval: Number(event.target.value) || 1 })
            }
            className="h-8 w-16"
          />
          <span>{labels.interval.split("{days}")[1]}</span>
        </label>
      </fieldset>
    </section>
  )
}

/* ------------------------------------------------------------------------------------------
 * Identities
 * ---------------------------------------------------------------------------------------- */

export type MailDkimStatus = "verified" | "pending" | "failed" | "missing"

/** An address the user sends as: the account address or an alias on a domain. */
export interface MailIdentity {
  id: string
  name: string
  email: string
  kind: "primary" | "alias" | "sendAs"
  /** DKIM signing for the address's domain (see the domain's DNS records). */
  dkim: MailDkimStatus
  default?: boolean
  /** Reply-To override. */
  replyTo?: string
}

export interface MailIdentitiesLabels {
  title: string
  description: string
  add: string
  name: string
  email: string
  primary: string
  alias: string
  sendAs: string
  default: string
  makeDefault: string
  remove: string
  verify: string
  cancel: string
  save: string
  dkim: Record<MailDkimStatus, string>
  dkimHint: Record<MailDkimStatus, string>
}

export const MAIL_IDENTITIES_LABELS: MailIdentitiesLabels = {
  title: "Addresses and aliases",
  description:
    "The addresses you can send from. Mail is DKIM-signed per domain.",
  add: "Add alias",
  name: "Display name",
  email: "Address",
  primary: "Primary",
  alias: "Alias",
  sendAs: "Send as (delegated)",
  default: "Default",
  makeDefault: "Make default",
  remove: "Remove {email}",
  verify: "Check DNS",
  cancel: "Cancel",
  save: "Add",
  dkim: {
    verified: "DKIM verified",
    pending: "DKIM pending",
    failed: "DKIM failed",
    missing: "No DKIM",
  },
  dkimHint: {
    verified: "Mail from this address is signed and passes DKIM.",
    pending: "Waiting for the DKIM record to appear in DNS.",
    failed: "The DKIM record in DNS does not match.",
    missing: "Add the DKIM record of this domain to sign its mail.",
  },
}

/** A DKIM status badge. */
export function MailDkimBadge({
  status,
  labels: custom,
}: {
  status: MailDkimStatus
  labels?: Partial<MailIdentitiesLabels>
}) {
  const labels = {
    ...MAIL_IDENTITIES_LABELS,
    ...custom,
    dkim: { ...MAIL_IDENTITIES_LABELS.dkim, ...custom?.dkim },
    dkimHint: { ...MAIL_IDENTITIES_LABELS.dkimHint, ...custom?.dkimHint },
  }
  const Icon =
    status === "verified"
      ? CheckIcon
      : status === "pending"
        ? ClockIcon
        : CircleAlertIcon
  return (
    <Badge
      variant={status === "failed" ? "destructive" : "outline"}
      title={labels.dkimHint[status]}
      className={cn(
        status === "verified" &&
          "border-transparent bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
        status === "pending" &&
          "border-transparent bg-amber-500/15 text-amber-700 dark:text-amber-400"
      )}
    >
      <Icon /> {labels.dkim[status]}
    </Badge>
  )
}

/**
 * Sending identities: the primary address and aliases with their DKIM status, which one is the
 * default, a DNS re-check per pending domain and a small form to add an alias.
 */
export function MailIdentities({
  identities,
  onAdd,
  onRemove,
  onMakeDefault,
  onVerify,
  domains,
  labels: custom,
  className,
}: {
  identities: MailIdentity[]
  onAdd?: (identity: { name: string; email: string }) => void
  onRemove?: (id: string) => void
  onMakeDefault?: (id: string) => void
  /** Re-check DNS for an identity's domain. */
  onVerify?: (id: string) => void
  /** Domains aliases may use; any address when absent. */
  domains?: string[]
  labels?: Partial<MailIdentitiesLabels>
  className?: string
}) {
  const labels = {
    ...MAIL_IDENTITIES_LABELS,
    ...custom,
    dkim: { ...MAIL_IDENTITIES_LABELS.dkim, ...custom?.dkim },
    dkimHint: { ...MAIL_IDENTITIES_LABELS.dkimHint, ...custom?.dkimHint },
  }
  const id = React.useId()
  const [adding, setAdding] = React.useState(false)
  const [form, setForm] = React.useState({
    name: "",
    local: "",
    domain: domains?.[0] ?? "",
  })
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 id={`${id}-title`} className="font-medium">
            {labels.title}
          </h3>
          <p className="text-sm text-muted-foreground">{labels.description}</p>
        </div>
        {onAdd && !adding ? (
          <Button variant="outline" size="sm" onClick={() => setAdding(true)}>
            <PlusIcon /> {labels.add}
          </Button>
        ) : null}
      </div>
      <ul className="flex flex-col divide-y rounded-lg border">
        {identities.map((identity) => (
          <li
            key={identity.id}
            className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3 text-sm"
          >
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-center gap-2 font-medium">
                <span className="truncate">{identity.name}</span>
                {identity.default ? (
                  <Badge variant="secondary">
                    <StarIcon /> {labels.default}
                  </Badge>
                ) : null}
              </span>
              <span className="truncate text-muted-foreground">
                {identity.email} ·{" "}
                {identity.kind === "primary"
                  ? labels.primary
                  : identity.kind === "sendAs"
                    ? labels.sendAs
                    : labels.alias}
              </span>
            </div>
            <MailDkimBadge status={identity.dkim} labels={labels} />
            <div className="flex items-center gap-1">
              {onVerify && identity.dkim !== "verified" ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onVerify(identity.id)}
                >
                  {labels.verify}
                </Button>
              ) : null}
              {onMakeDefault && !identity.default ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onMakeDefault(identity.id)}
                >
                  {labels.makeDefault}
                </Button>
              ) : null}
              {onRemove && identity.kind !== "primary" ? (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={fill(labels.remove, { email: identity.email })}
                  title={fill(labels.remove, { email: identity.email })}
                  onClick={() => onRemove(identity.id)}
                >
                  <Trash2Icon />
                </Button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      {adding && onAdd ? (
        <form
          className="flex flex-col gap-3 rounded-lg border p-3"
          onSubmit={(event) => {
            event.preventDefault()
            const email = domains
              ? `${form.local.trim()}@${form.domain}`
              : form.local.trim()
            if (!form.local.trim()) return
            onAdd({ name: form.name.trim(), email })
            setForm({ name: "", local: "", domain: domains?.[0] ?? "" })
            setAdding(false)
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium">{labels.name}</span>
              <Input
                value={form.name}
                onChange={(event) =>
                  setForm((f) => ({ ...f, name: event.target.value }))
                }
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium">{labels.email}</span>
              <span className="flex items-center gap-1">
                <Input
                  required
                  type={domains ? "text" : "email"}
                  value={form.local}
                  onChange={(event) =>
                    setForm((f) => ({ ...f, local: event.target.value }))
                  }
                />
                {domains ? (
                  <>
                    <span className="text-muted-foreground">@</span>
                    <select
                      className={select}
                      aria-label={labels.email}
                      value={form.domain}
                      onChange={(event) =>
                        setForm((f) => ({ ...f, domain: event.target.value }))
                      }
                    >
                      {domains.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </>
                ) : null}
              </span>
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setAdding(false)}
            >
              {labels.cancel}
            </Button>
            <Button type="submit" size="sm">
              {labels.save}
            </Button>
          </div>
        </form>
      ) : null}
    </section>
  )
}
