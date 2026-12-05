"use client"

import {
  CalendarIcon,
  ContactIcon,
  ForwardIcon,
  InboxIcon,
  PlusIcon,
  SendIcon,
  ServerIcon,
  Share2Icon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { CopyButton } from "@/components/opngw/copy-button"
import { UsageMeter } from "@/components/opngw/usage-meter"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

const fill = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""))

function formatBytes(bytes: number, locale?: string) {
  const units = [
    "byte",
    "kilobyte",
    "megabyte",
    "gigabyte",
    "terabyte",
  ] as const
  let v = bytes
  let u = 0
  while (v >= 1000 && u < units.length - 1) {
    v /= 1000
    u++
  }
  return new Intl.NumberFormat(locale ?? "en-US", {
    style: "unit",
    unit: units[u],
    unitDisplay: "short",
    maximumFractionDigits: 1,
  }).format(v)
}

/* ------------------------------------------------------------------------------------------
 * Quota
 * ---------------------------------------------------------------------------------------- */

export interface MailQuotaLabels {
  title: string
  of: string
  parts: Record<string, string>
}

export const MAIL_QUOTA_LABELS: MailQuotaLabels = {
  title: "Storage",
  of: "{used} of {limit}",
  parts: {
    mail: "Mail",
    files: "Files",
    calendars: "Calendars and contacts",
    total: "Total",
  },
}

/** The account's quota as a meter, with mail, files and calendar parts. */
export function MailQuota({
  used,
  limit,
  parts = {},
  action,
  locale,
  labels: custom,
  className,
}: {
  /** Bytes. */
  used: number
  limit: number
  /** Bytes per part (`mail`, `files`, `calendars`, …). */
  parts?: Record<string, number>
  action?: React.ReactNode
  locale?: string
  labels?: Partial<MailQuotaLabels>
  className?: string
}) {
  const labels = {
    ...MAIL_QUOTA_LABELS,
    ...custom,
    parts: { ...MAIL_QUOTA_LABELS.parts, ...custom?.parts },
  }
  return (
    <UsageMeter
      title={labels.title}
      action={action}
      className={className}
      items={[
        {
          id: "total",
          label: labels.parts.total,
          used,
          limit,
          display: fill(labels.of, {
            used: formatBytes(used, locale),
            limit: formatBytes(limit, locale),
          }),
        },
        ...Object.entries(parts).map(([id, bytes]) => ({
          id,
          label: labels.parts[id] ?? id,
          used: bytes,
          display: formatBytes(bytes, locale),
        })),
      ]}
    />
  )
}

/* ------------------------------------------------------------------------------------------
 * Sharing (ACL)
 * ---------------------------------------------------------------------------------------- */

export type MailAccess = "read" | "write" | "admin"

/** A folder, calendar or address book and who it is shared with (IMAP ACL / WebDAV ACL). */
export interface SharedResource {
  id: string
  name: string
  kind: "folder" | "calendar" | "addressbook" | "mailbox"
  grants: { principal: string; access: MailAccess }[]
}

export interface MailboxSharingLabels {
  title: string
  description: string
  kinds: Record<SharedResource["kind"], string>
  access: Record<MailAccess, string>
  accessHint: Record<MailAccess, string>
  share: string
  principal: string
  remove: string
  notShared: string
  sharedWithMe: string
  owner: string
}

export const MAILBOX_SHARING_LABELS: MailboxSharingLabels = {
  title: "Sharing",
  description:
    "Share folders, calendars and address books with people or groups in your organisation.",
  kinds: {
    folder: "Folder",
    calendar: "Calendar",
    addressbook: "Address book",
    mailbox: "Shared mailbox",
  },
  access: { read: "Read", write: "Read and write", admin: "Admin" },
  accessHint: {
    read: "See and search",
    write: "Also add, change, delete and flag",
    admin: "Also share with others",
  },
  share: "Share",
  principal: "Person or group address",
  remove: "Stop sharing with {principal}",
  notShared: "Not shared",
  sharedWithMe: "Shared with me",
  owner: "from {owner}",
}

/**
 * Sharing of folders, calendars and address books (ACLs: read, read and write, admin), and the
 * shared mailboxes the user can open.
 */
export function MailboxSharing({
  resources,
  onChange,
  sharedWithMe = [],
  onSearchPrincipals,
  labels: custom,
  className,
}: {
  resources: SharedResource[]
  onChange: (resources: SharedResource[]) => void
  /** Mailboxes and folders others shared with the user. */
  sharedWithMe?: {
    id: string
    name: string
    owner: string
    access: MailAccess
  }[]
  /** Suggestions for the address field. */
  onSearchPrincipals?: (q: string) => string[]
  labels?: Partial<MailboxSharingLabels>
  className?: string
}) {
  const labels = {
    ...MAILBOX_SHARING_LABELS,
    ...custom,
    kinds: { ...MAILBOX_SHARING_LABELS.kinds, ...custom?.kinds },
    access: { ...MAILBOX_SHARING_LABELS.access, ...custom?.access },
    accessHint: { ...MAILBOX_SHARING_LABELS.accessHint, ...custom?.accessHint },
  }
  const [selected, setSelected] = React.useState(resources[0]?.id)
  const [principal, setPrincipal] = React.useState("")
  const [access, setAccess] = React.useState<MailAccess>("read")
  const listId = React.useId()
  const current = resources.find((r) => r.id === selected) ?? resources[0]
  const update = (grants: SharedResource["grants"]) =>
    current &&
    onChange(resources.map((r) => (r.id === current.id ? { ...r, grants } : r)))
  const select =
    "h-8 rounded-lg border border-input bg-transparent px-2 text-sm dark:bg-input/30"
  return (
    <section
      aria-label={labels.title}
      className={cn("flex flex-col gap-3", className)}
    >
      <div>
        <h3 className="flex items-center gap-2 font-medium">
          <Share2Icon className="size-4 text-muted-foreground" /> {labels.title}
        </h3>
        <p className="text-sm text-muted-foreground">{labels.description}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-[14rem_1fr]">
        <ul
          role="listbox"
          aria-label={labels.title}
          className="flex flex-col gap-0.5"
        >
          {resources.map((r) => (
            <li
              key={r.id}
              role="option"
              tabIndex={0}
              aria-selected={r.id === current?.id}
              onClick={() => setSelected(r.id)}
              onKeyDown={(e) =>
                (e.key === "Enter" || e.key === " ") &&
                (e.preventDefault(), setSelected(r.id))
              }
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
                r.id === current?.id
                  ? "bg-accent font-medium"
                  : "hover:bg-muted"
              )}
            >
              {r.kind === "calendar" ? (
                <CalendarIcon className="size-4 text-muted-foreground" />
              ) : r.kind === "addressbook" ? (
                <ContactIcon className="size-4 text-muted-foreground" />
              ) : (
                <InboxIcon className="size-4 text-muted-foreground" />
              )}
              <span className="min-w-0 flex-1 truncate">{r.name}</span>
              {r.grants.length ? (
                <Badge variant="secondary" className="tabular-nums">
                  {r.grants.length}
                </Badge>
              ) : null}
            </li>
          ))}
        </ul>
        {current ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">
              {labels.kinds[current.kind]}:{" "}
              <span className="font-medium text-foreground">
                {current.name}
              </span>
            </p>
            <form
              className="flex flex-wrap gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                const p = principal.trim().toLowerCase()
                if (!p.includes("@")) return
                update([
                  ...current.grants.filter((g) => g.principal !== p),
                  { principal: p, access },
                ])
                setPrincipal("")
              }}
            >
              <Input
                list={listId}
                aria-label={labels.principal}
                placeholder={labels.principal}
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
                className="h-8 min-w-48 flex-1"
              />
              <datalist id={listId}>
                {(onSearchPrincipals?.(principal) ?? []).map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
              <select
                aria-label={labels.access.read}
                className={select}
                value={access}
                onChange={(e) => setAccess(e.target.value as MailAccess)}
              >
                {(Object.keys(labels.access) as MailAccess[]).map((a) => (
                  <option key={a} value={a}>
                    {labels.access[a]}
                  </option>
                ))}
              </select>
              <Button type="submit" size="sm">
                <PlusIcon /> {labels.share}
              </Button>
            </form>
            <ul className="flex flex-col divide-y rounded-lg border text-sm">
              {current.grants.length === 0 ? (
                <li className="p-3 text-muted-foreground">
                  {labels.notShared}
                </li>
              ) : null}
              {current.grants.map((g) => (
                <li
                  key={g.principal}
                  className="flex flex-wrap items-center gap-2 p-3"
                >
                  <span className="min-w-0 flex-1 truncate">{g.principal}</span>
                  <select
                    aria-label={fill(labels.remove, { principal: g.principal })}
                    title={labels.accessHint[g.access]}
                    className={select}
                    value={g.access}
                    onChange={(e) =>
                      update(
                        current.grants.map((x) =>
                          x.principal === g.principal
                            ? { ...x, access: e.target.value as MailAccess }
                            : x
                        )
                      )
                    }
                  >
                    {(Object.keys(labels.access) as MailAccess[]).map((a) => (
                      <option key={a} value={a}>
                        {labels.access[a]}
                      </option>
                    ))}
                  </select>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={fill(labels.remove, { principal: g.principal })}
                    onClick={() =>
                      update(
                        current.grants.filter(
                          (x) => x.principal !== g.principal
                        )
                      )
                    }
                  >
                    <Trash2Icon />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      {sharedWithMe.length ? (
        <div className="flex flex-col gap-1.5">
          <h4 className="text-sm font-medium">{labels.sharedWithMe}</h4>
          <ul className="flex flex-col divide-y rounded-lg border text-sm">
            {sharedWithMe.map((s) => (
              <li key={s.id} className="flex items-center gap-2 p-3">
                <InboxIcon className="size-4 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate">
                  {s.name}{" "}
                  <span className="text-muted-foreground">
                    {fill(labels.owner, { owner: s.owner })}
                  </span>
                </span>
                <Badge variant="outline">{labels.access[s.access]}</Badge>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}

/* ------------------------------------------------------------------------------------------
 * Client setup
 * ---------------------------------------------------------------------------------------- */

/** One protocol endpoint to configure in a client. */
export interface ClientEndpoint {
  protocol: "imap" | "pop3" | "smtp" | "jmap" | "caldav" | "carddav" | "webdav"
  host: string
  port?: number
  /** `ssl` (implicit TLS) or `starttls`. */
  security?: "ssl" | "starttls"
  /** A full URL (JMAP, DAV). */
  url?: string
}

export interface MailClientSetupLabels {
  title: string
  description: string
  username: string
  password: string
  passwordHint: string
  server: string
  port: string
  security: string
  url: string
  copy: string
  autoconfig: string
  autoconfigHint: string
  download: string
  protocols: Record<ClientEndpoint["protocol"], string>
  securities: Record<"ssl" | "starttls", string>
}

export const MAIL_CLIENT_SETUP_LABELS: MailClientSetupLabels = {
  title: "Connect an app",
  description: "Settings for mail, calendar and contacts apps.",
  username: "User name",
  password: "Password",
  passwordHint: "An app password (see Security)",
  server: "Server",
  port: "Port",
  security: "Security",
  url: "Address",
  copy: "Copy {what}",
  autoconfig: "Automatic setup",
  autoconfigHint:
    "Most apps find these settings by themselves from your address (autoconfig, autodiscover). Apple devices can install a profile.",
  download: "Download profile",
  protocols: {
    imap: "IMAP (incoming)",
    pop3: "POP3 (incoming)",
    smtp: "SMTP (outgoing)",
    jmap: "JMAP",
    caldav: "CalDAV (calendars, tasks)",
    carddav: "CardDAV (contacts)",
    webdav: "WebDAV (files)",
  },
  securities: { ssl: "SSL/TLS", starttls: "STARTTLS" },
}

/** IMAP/SMTP/JMAP/CalDAV/CardDAV/WebDAV settings with copy buttons, and autoconfig. */
export function MailClientSetup({
  username,
  endpoints,
  profileHref,
  labels: custom,
  className,
}: {
  username: string
  endpoints: ClientEndpoint[]
  /** A .mobileconfig (or similar) download. */
  profileHref?: string
  labels?: Partial<MailClientSetupLabels>
  className?: string
}) {
  const labels = {
    ...MAIL_CLIENT_SETUP_LABELS,
    ...custom,
    protocols: { ...MAIL_CLIENT_SETUP_LABELS.protocols, ...custom?.protocols },
    securities: {
      ...MAIL_CLIENT_SETUP_LABELS.securities,
      ...custom?.securities,
    },
  }
  const field = (label: string, value: string) => (
    <div className="flex min-w-0 items-center gap-2">
      <dt className="w-20 shrink-0 text-xs text-muted-foreground">{label}</dt>
      <dd className="flex min-w-0 items-center gap-1">
        <code className="truncate font-mono text-xs">{value}</code>
        <CopyButton value={value} label={fill(labels.copy, { what: label })} />
      </dd>
    </div>
  )
  return (
    <section
      aria-label={labels.title}
      className={cn("@container/setup flex flex-col gap-3", className)}
    >
      <div>
        <h3 className="flex items-center gap-2 font-medium">
          <ServerIcon className="size-4 text-muted-foreground" /> {labels.title}
        </h3>
        <p className="text-sm text-muted-foreground">{labels.description}</p>
      </div>
      <dl className="flex flex-col gap-1 rounded-lg border p-3">
        {field(labels.username, username)}
        <div className="flex items-center gap-2">
          <dt className="w-20 shrink-0 text-xs text-muted-foreground">
            {labels.password}
          </dt>
          <dd className="text-xs">{labels.passwordHint}</dd>
        </div>
      </dl>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 @xl/setup:grid-cols-2">
        {endpoints.map((e) => (
          <dl
            key={`${e.protocol}-${e.port}`}
            className="flex flex-col gap-1 rounded-lg border p-3"
          >
            <p className="mb-1 flex items-center gap-2 text-sm font-medium">
              {e.protocol === "smtp" ? (
                <SendIcon className="size-3.5" />
              ) : e.protocol === "caldav" ? (
                <CalendarIcon className="size-3.5" />
              ) : e.protocol === "carddav" ? (
                <ContactIcon className="size-3.5" />
              ) : (
                <InboxIcon className="size-3.5" />
              )}
              {labels.protocols[e.protocol]}
            </p>
            {e.url ? field(labels.url, e.url) : null}
            {!e.url || e.port ? field(labels.server, e.host) : null}
            {e.port ? field(labels.port, String(e.port)) : null}
            {e.security ? (
              <div className="flex items-center gap-2">
                <dt className="w-20 shrink-0 text-xs text-muted-foreground">
                  {labels.security}
                </dt>
                <dd>
                  <Badge variant="outline">
                    {labels.securities[e.security]}
                  </Badge>
                </dd>
              </div>
            ) : null}
          </dl>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-muted/50 p-3 text-sm">
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-medium">{labels.autoconfig}</span>
          <span className="text-xs text-muted-foreground">
            {labels.autoconfigHint}
          </span>
        </span>
        {profileHref ? (
          <Button
            size="sm"
            variant="outline"
            nativeButton={false}
            render={<a href={profileHref} download />}
          >
            {labels.download}
          </Button>
        ) : null}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------------------------------
 * Forwarding
 * ---------------------------------------------------------------------------------------- */

export interface MailForwardingSettings {
  enabled: boolean
  to: string[]
  /** Keep a copy in the inbox. */
  keepCopy: boolean
}

export interface MailForwardingLabels {
  title: string
  description: string
  enabled: string
  add: string
  placeholder: string
  remove: string
  keepCopy: string
  invalid: string
}

export const MAIL_FORWARDING_LABELS: MailForwardingLabels = {
  title: "Forwarding",
  description:
    "Send a copy of every incoming message to other addresses (redirected with SRS, so SPF still passes).",
  enabled: "Forward incoming mail",
  add: "Add",
  placeholder: "name@example.com",
  remove: "Stop forwarding to {email}",
  keepCopy: "Keep a copy in the inbox",
  invalid: "Enter a valid address.",
}

/** Forwarding of all incoming mail to one or more addresses, with or without a kept copy. */
export function MailForwarding({
  value,
  onChange,
  labels: custom,
  className,
}: {
  value: MailForwardingSettings
  onChange: (value: MailForwardingSettings) => void
  labels?: Partial<MailForwardingLabels>
  className?: string
}) {
  const labels = { ...MAIL_FORWARDING_LABELS, ...custom }
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState(false)
  return (
    <section
      aria-label={labels.title}
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <h3 className="flex items-center gap-2 font-medium">
            <ForwardIcon className="size-4 text-muted-foreground" />{" "}
            {labels.title}
          </h3>
          <p className="text-sm text-muted-foreground">{labels.description}</p>
        </div>
        <Switch
          aria-label={labels.enabled}
          checked={value.enabled}
          onCheckedChange={(enabled) => onChange({ ...value, enabled })}
        />
      </div>
      <fieldset
        disabled={!value.enabled}
        className="flex flex-col gap-3 disabled:opacity-60"
      >
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const v = email.trim().toLowerCase()
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setError(true)
            if (!value.to.includes(v))
              onChange({ ...value, to: [...value.to, v] })
            setEmail("")
            setError(false)
          }}
        >
          <Input
            type="email"
            aria-label={labels.placeholder}
            placeholder={labels.placeholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-8"
          />
          <Button type="submit" size="sm">
            <PlusIcon /> {labels.add}
          </Button>
        </form>
        {error ? (
          <p role="alert" className="text-xs text-destructive">
            {labels.invalid}
          </p>
        ) : null}
        <ul className="flex flex-wrap gap-1.5">
          {value.to.map((t) => (
            <li key={t}>
              <Badge variant="secondary" className="gap-1">
                {t}
                <button
                  type="button"
                  aria-label={fill(labels.remove, { email: t })}
                  onClick={() =>
                    onChange({ ...value, to: value.to.filter((x) => x !== t) })
                  }
                >
                  <XIcon />
                </button>
              </Badge>
            </li>
          ))}
        </ul>
        <label className="flex items-center gap-2 text-sm">
          <Switch
            size="sm"
            checked={value.keepCopy}
            onCheckedChange={(keepCopy) => onChange({ ...value, keepCopy })}
          />
          {labels.keepCopy}
        </label>
      </fieldset>
    </section>
  )
}
