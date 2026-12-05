"use client"

import {
  ChevronRightIcon,
  PencilIcon,
  PlusIcon,
  RotateCwIcon,
  SendIcon,
  Trash2Icon,
  WebhookIcon,
} from "lucide-react"
import * as React from "react"

import { cmsId, formatDateTime } from "@/components/opngw/cms-shared"
import { JsonViewer } from "@/components/opngw/json-viewer"
import { SecretValue } from "@/components/opngw/secret-value"
import { StatusBadge } from "@/components/opngw/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** The events a webhook can listen to. */
export type WebhookEvent =
  | "entry.create"
  | "entry.update"
  | "entry.publish"
  | "entry.unpublish"
  | "entry.delete"
  | "media.create"
  | "media.delete"

/** A webhook endpoint. */
export interface Webhook {
  id: string
  name: string
  url: string
  events: WebhookEvent[]
  /** Only for these content types (all when empty). */
  collections?: string[]
  /** The signing secret (HMAC-SHA256 of the body in X-Signature). */
  secret: string
  enabled: boolean
}

/** One delivery attempt. */
export interface WebhookDelivery {
  id: string
  webhookId: string
  event: WebhookEvent
  /** ISO date-time. */
  at: string
  /** HTTP status; 0 for a network error or timeout. */
  status: number
  durationMs: number
  request: unknown
  response?: string
  attempt?: number
}

/** The texts of the webhook settings. */
export interface WebhookSettingsLabels {
  title: string
  description: string
  add: string
  edit: string
  remove: string
  name: string
  url: string
  events: string
  collections: string
  allCollections: string
  secret: string
  enabled: string
  save: string
  cancel: string
  newWebhook: string
  editWebhook: string
  test: string
  testing: string
  deliveries: string
  noDeliveries: string
  redeliver: string
  request: string
  response: string
  duration: string
  attempt: string
  failed: string
  empty: string
  eventNames: Record<WebhookEvent, string>
  successRate: string
}

export const WEBHOOK_SETTINGS_LABELS: WebhookSettingsLabels = {
  title: "Webhooks",
  description: "Notify other services when content is published or changes.",
  add: "Add webhook",
  edit: "Edit {name}",
  remove: "Remove {name}",
  name: "Name",
  url: "Endpoint URL",
  events: "Events",
  collections: "Content types",
  allCollections: "All content types",
  secret: "Signing secret",
  enabled: "Enabled",
  save: "Save",
  cancel: "Cancel",
  newWebhook: "New webhook",
  editWebhook: "Edit webhook",
  test: "Send test",
  testing: "Sending…",
  deliveries: "Recent deliveries",
  noDeliveries: "No deliveries yet.",
  redeliver: "Redeliver",
  request: "Request",
  response: "Response",
  duration: "{ms} ms",
  attempt: "Attempt {n}",
  failed: "Failed",
  empty: "No webhooks yet.",
  eventNames: {
    "entry.create": "Entry created",
    "entry.update": "Entry updated",
    "entry.publish": "Entry published",
    "entry.unpublish": "Entry unpublished",
    "entry.delete": "Entry deleted",
    "media.create": "Media uploaded",
    "media.delete": "Media deleted",
  },
  successRate: "{n}% delivered",
}

const EVENTS = Object.keys(WEBHOOK_SETTINGS_LABELS.eventNames) as WebhookEvent[]

const fmt = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""))

const ok = (status: number) => status >= 200 && status < 300

/**
 * Webhooks for publish events (Strapi / Sanity / Directus style): endpoints with events, content
 * type filters, a signing secret and an on/off switch; a test send and a delivery log with status,
 * duration, request and response, and redelivery. Deliveries come from `onTest` and `onRedeliver`.
 */
export function WebhookSettings({
  webhooks: webhooksProp,
  defaultWebhooks = [],
  onChange,
  deliveries: deliveriesProp,
  defaultDeliveries = [],
  collections = [],
  onTest,
  onRedeliver,
  locale = "en-US",
  labels: custom,
  className,
}: {
  webhooks?: Webhook[]
  defaultWebhooks?: Webhook[]
  onChange?: (webhooks: Webhook[]) => void
  deliveries?: WebhookDelivery[]
  defaultDeliveries?: WebhookDelivery[]
  /** Content types to filter by: id and label. */
  collections?: { id: string; label: string }[]
  /** Sends a test event and resolves with the delivery. */
  onTest?: (webhook: Webhook) => Promise<WebhookDelivery>
  onRedeliver?: (delivery: WebhookDelivery) => Promise<WebhookDelivery>
  locale?: string
  labels?: Partial<WebhookSettingsLabels>
  className?: string
}) {
  const labels = {
    ...WEBHOOK_SETTINGS_LABELS,
    ...custom,
    eventNames: {
      ...WEBHOOK_SETTINGS_LABELS.eventNames,
      ...custom?.eventNames,
    },
  }
  const [own, setOwn] = React.useState(defaultWebhooks)
  const webhooks = webhooksProp ?? own
  const setWebhooks = (next: Webhook[]) => {
    if (webhooksProp === undefined) setOwn(next)
    onChange?.(next)
  }
  const [ownDeliveries, setOwnDeliveries] = React.useState(defaultDeliveries)
  const deliveries = deliveriesProp ?? ownDeliveries
  const addDelivery = (d: WebhookDelivery) =>
    setOwnDeliveries((list) => [d, ...list])
  const [editing, setEditing] = React.useState<Webhook | null>(null)
  const [selected, setSelected] = React.useState(webhooks[0]?.id ?? "")
  const [busy, setBusy] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState<string | null>(null)
  const current = webhooks.find((w) => w.id === selected)
  const log = deliveries.filter((d) => d.webhookId === current?.id)

  return (
    <div
      className={cn(
        "@container flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground",
        className
      )}
    >
      <div className="flex flex-wrap items-start gap-2">
        <div className="flex-1">
          <h2 className="font-semibold">{labels.title}</h2>
          <p className="text-sm text-muted-foreground">{labels.description}</p>
        </div>
        <Button
          size="sm"
          onClick={() =>
            setEditing({
              id: "",
              name: "",
              url: "https://",
              events: ["entry.publish"],
              secret: `whsec_${Math.random().toString(36).slice(2, 14)}`,
              enabled: true,
            })
          }
        >
          <PlusIcon /> {labels.add}
        </Button>
      </div>
      {webhooks.length ? (
        <ul className="flex flex-col divide-y rounded-lg border">
          {webhooks.map((w) => {
            const mine = deliveries.filter((d) => d.webhookId === w.id)
            const rate = mine.length
              ? Math.round(
                  (mine.filter((d) => ok(d.status)).length / mine.length) * 100
                )
              : null
            return (
              <li
                key={w.id}
                className={cn(
                  "flex flex-wrap items-center gap-3 p-3",
                  selected === w.id && "bg-muted/40"
                )}
              >
                <WebhookIcon className="size-5 shrink-0 text-muted-foreground" />
                <button
                  type="button"
                  aria-pressed={selected === w.id}
                  onClick={() => setSelected(w.id)}
                  className="flex min-w-0 flex-1 flex-col rounded text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="font-medium">{w.name}</span>
                  <span className="truncate font-mono text-xs text-muted-foreground">
                    {w.url}
                  </span>
                  <span className="mt-1 flex flex-wrap gap-1">
                    {w.events.map((e) => (
                      <Badge
                        key={e}
                        variant="secondary"
                        className="font-mono text-[10px]"
                      >
                        {e}
                      </Badge>
                    ))}
                  </span>
                </button>
                {rate !== null ? (
                  <StatusBadge
                    tone={
                      rate === 100
                        ? "success"
                        : rate >= 80
                          ? "warning"
                          : "danger"
                    }
                  >
                    {fmt(labels.successRate, { n: rate })}
                  </StatusBadge>
                ) : null}
                <Switch
                  aria-label={`${labels.enabled}: ${w.name}`}
                  checked={w.enabled}
                  onCheckedChange={(v) =>
                    setWebhooks(
                      webhooks.map((x) =>
                        x.id === w.id ? { ...x, enabled: v } : x
                      )
                    )
                  }
                />
                {onTest ? (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy === w.id || !w.enabled}
                    onClick={() => {
                      setBusy(w.id)
                      setSelected(w.id)
                      onTest(w)
                        .then(addDelivery)
                        .finally(() => setBusy(null))
                    }}
                  >
                    <SendIcon /> {busy === w.id ? labels.testing : labels.test}
                  </Button>
                ) : null}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={fmt(labels.edit, { name: w.name })}
                  onClick={() => setEditing(w)}
                >
                  <PencilIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={fmt(labels.remove, { name: w.name })}
                  onClick={() =>
                    setWebhooks(webhooks.filter((x) => x.id !== w.id))
                  }
                >
                  <Trash2Icon />
                </Button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      )}
      {current ? (
        <section aria-label={labels.deliveries} className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">
            {labels.deliveries} · {current.name}
          </h3>
          {log.length ? (
            <ul className="flex flex-col divide-y rounded-lg border">
              {log.map((d) => {
                const isOpen = open === d.id
                return (
                  <li key={d.id}>
                    <div className="flex flex-wrap items-center gap-3 px-3 py-2 text-sm">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpen(isOpen ? null : d.id)}
                        className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 rounded text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ChevronRightIcon
                          className={cn(
                            "size-4 shrink-0 text-muted-foreground transition-transform",
                            isOpen && "rotate-90"
                          )}
                        />
                        <StatusBadge tone={ok(d.status) ? "success" : "danger"}>
                          {d.status || labels.failed}
                        </StatusBadge>
                        <span className="font-mono text-xs">{d.event}</span>
                        <span className="hidden truncate text-xs text-muted-foreground @lg:inline">
                          {labels.eventNames[d.event]}
                        </span>
                        <span className="ml-auto text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                          {fmt(labels.duration, { ms: d.durationMs })} ·{" "}
                          {formatDateTime(d.at, locale)}
                        </span>
                      </button>
                      {onRedeliver ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busy === d.id}
                          onClick={() => {
                            setBusy(d.id)
                            onRedeliver(d)
                              .then(addDelivery)
                              .finally(() => setBusy(null))
                          }}
                        >
                          <RotateCwIcon /> {labels.redeliver}
                        </Button>
                      ) : null}
                    </div>
                    {isOpen ? (
                      <div className="grid gap-3 border-t bg-muted/20 p-3 @4xl:grid-cols-2">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-medium text-muted-foreground">
                            {labels.request}
                            {d.attempt
                              ? ` · ${fmt(labels.attempt, { n: d.attempt })}`
                              : ""}
                          </span>
                          <JsonViewer
                            value={d.request}
                            label={labels.request}
                            defaultOpen={2}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-medium text-muted-foreground">
                            {labels.response}
                          </span>
                          <pre className="overflow-auto rounded-md border bg-background p-3 font-mono text-xs whitespace-pre-wrap">
                            {d.response ?? "—"}
                          </pre>
                        </div>
                      </div>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              {labels.noDeliveries}
            </p>
          )}
        </section>
      ) : null}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="sm:max-w-lg">
          {editing ? (
            <WebhookForm
              key={editing.id || "new"}
              webhook={editing}
              collections={collections}
              labels={labels}
              onCancel={() => setEditing(null)}
              onSave={(w) => {
                if (w.id)
                  setWebhooks(webhooks.map((x) => (x.id === w.id ? w : x)))
                else {
                  const created = { ...w, id: cmsId("wh") }
                  setWebhooks([...webhooks, created])
                  setSelected(created.id)
                }
                setEditing(null)
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function WebhookForm({
  webhook: initial,
  collections,
  labels,
  onCancel,
  onSave,
}: {
  webhook: Webhook
  collections: { id: string; label: string }[]
  labels: WebhookSettingsLabels
  onCancel: () => void
  onSave: (webhook: Webhook) => void
}) {
  const [w, setW] = React.useState(initial)
  const id = React.useId()
  const toggle = <K extends "events" | "collections">(
    key: K,
    value: string
  ) => {
    const list = (w[key] ?? []) as string[]
    setW({
      ...w,
      [key]: list.includes(value)
        ? list.filter((x) => x !== value)
        : [...list, value],
    })
  }
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (w.events.length) onSave(w)
      }}
    >
      <DialogHeader>
        <DialogTitle>
          {w.id ? labels.editWebhook : labels.newWebhook}
        </DialogTitle>
        <DialogDescription>{labels.description}</DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-name`}>{labels.name}</Label>
        <Input
          id={`${id}-name`}
          required
          value={w.name}
          onChange={(e) => setW({ ...w, name: e.target.value })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-url`}>{labels.url}</Label>
        <Input
          id={`${id}-url`}
          type="url"
          required
          pattern="https?://.+"
          value={w.url}
          className="font-mono"
          onChange={(e) => setW({ ...w, url: e.target.value })}
        />
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">{labels.events}</legend>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {EVENTS.map((e) => (
            <label key={e} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="accent-primary"
                checked={w.events.includes(e)}
                onChange={() => toggle("events", e)}
              />
              {labels.eventNames[e]}
            </label>
          ))}
        </div>
      </fieldset>
      {collections.length ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">
            {labels.collections}
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {collections.map((c) => (
              <label
                key={c.id}
                className="flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-sm has-checked:border-primary has-checked:bg-primary/10"
              >
                <input
                  type="checkbox"
                  className="accent-primary"
                  checked={(w.collections ?? []).includes(c.id)}
                  onChange={() => toggle("collections", c.id)}
                />
                {c.label}
              </label>
            ))}
          </div>
          {!(w.collections ?? []).length ? (
            <p className="text-xs text-muted-foreground">
              {labels.allCollections}
            </p>
          ) : null}
        </fieldset>
      ) : null}
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">{labels.secret}</span>
        <SecretValue value={w.secret} />
      </div>
      <label className="flex items-center justify-between text-sm">
        {labels.enabled}
        <Switch
          checked={w.enabled}
          onCheckedChange={(v) => setW({ ...w, enabled: v })}
        />
      </label>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button type="submit" disabled={!w.events.length}>
          {labels.save}
        </Button>
      </DialogFooter>
    </form>
  )
}
