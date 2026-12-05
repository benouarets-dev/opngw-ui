"use client"

import {
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  GlobeIcon,
  RefreshCwIcon,
  RotateCwIcon,
  SearchIcon,
  ShieldIcon,
  UserIcon,
  UsersIcon,
  ListIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { BarChartCard } from "@/components/opngw/bar-chart-card"
import { CopyButton } from "@/components/opngw/copy-button"
import { DonutChartCard } from "@/components/opngw/donut-chart-card"
import { LogTable, type LogRow } from "@/components/opngw/log-table"
import { StatCard } from "@/components/opngw/stat-card"
import type { Tone } from "@/components/opngw/status-badge"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

const fill = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""))
const fmt = (iso: string, locale?: string) =>
  new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso))

/* ------------------------------------------------------------------------------------------
 * Domains and DNS
 * ---------------------------------------------------------------------------------------- */

export type DnsRecordKind =
  "MX" | "SPF" | "DKIM" | "DMARC" | "MTA-STS" | "TLS-RPT" | "SRV" | "CNAME"
export type DnsCheck = "ok" | "missing" | "mismatch" | "pending"

export interface DnsRecord {
  kind: DnsRecordKind
  type: "MX" | "TXT" | "CNAME" | "SRV"
  name: string
  value: string
  status: DnsCheck
  /** What the resolver returned, when it differs. */
  found?: string
}

export interface MailDomain {
  id: string
  name: string
  records: DnsRecord[]
  accounts?: number
  checkedAt?: string
}

export interface MailDomainsLabels {
  title: string
  records: string
  kind: string
  type: string
  name: string
  value: string
  status: string
  found: string
  check: string
  checked: string
  copy: string
  ready: string
  incomplete: string
  accounts: string
  checks: Record<DnsCheck, string>
}

export const MAIL_DOMAINS_LABELS: MailDomainsLabels = {
  title: "Domains",
  records: "DNS records",
  kind: "Purpose",
  type: "Type",
  name: "Name",
  value: "Value",
  status: "Status",
  found: "Found: {value}",
  check: "Check DNS",
  checked: "Checked {date}",
  copy: "Copy {what}",
  ready: "Ready",
  incomplete: "{count} to fix",
  accounts: "{count} accounts",
  checks: {
    ok: "OK",
    missing: "Missing",
    mismatch: "Mismatch",
    pending: "Checking",
  },
}

const CHECK_ICON: Record<DnsCheck, React.ReactNode> = {
  ok: <CircleCheckIcon className="size-4 text-emerald-600" />,
  missing: <CircleAlertIcon className="size-4 text-destructive" />,
  mismatch: <CircleAlertIcon className="size-4 text-amber-500" />,
  pending: (
    <CircleDashedIcon className="size-4 animate-spin text-muted-foreground" />
  ),
}

/** Mail domains with their DNS checklist (MX, SPF, DKIM, DMARC, MTA-STS, TLS-RPT): status and copyable values. */
export function MailDomains({
  domains,
  onCheck,
  locale,
  labels: custom,
  className,
}: {
  domains: MailDomain[]
  onCheck?: (id: string) => void
  locale?: string
  labels?: Partial<MailDomainsLabels>
  className?: string
}) {
  const labels = {
    ...MAIL_DOMAINS_LABELS,
    ...custom,
    checks: { ...MAIL_DOMAINS_LABELS.checks, ...custom?.checks },
  }
  const [open, setOpen] = React.useState<string | undefined>(domains[0]?.id)
  return (
    <section
      aria-label={labels.title}
      className={cn("flex flex-col gap-3", className)}
    >
      {domains.map((d) => {
        const bad = d.records.filter((r) => r.status !== "ok").length
        const expanded = open === d.id
        return (
          <div key={d.id} className="rounded-lg border">
            <div className="flex flex-wrap items-center gap-3 p-3">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? undefined : d.id)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <GlobeIcon className="size-4 text-muted-foreground" />
                <span className="font-medium">{d.name}</span>
                <Badge
                  variant={bad ? "outline" : "secondary"}
                  className={cn(
                    bad
                      ? "border-amber-500/50 text-amber-700 dark:text-amber-400"
                      : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                  )}
                >
                  {bad ? fill(labels.incomplete, { count: bad }) : labels.ready}
                </Badge>
                {d.accounts !== undefined ? (
                  <span className="text-xs text-muted-foreground">
                    {fill(labels.accounts, { count: d.accounts })}
                  </span>
                ) : null}
              </button>
              {d.checkedAt ? (
                <span className="text-xs text-muted-foreground">
                  {fill(labels.checked, { date: fmt(d.checkedAt, locale) })}
                </span>
              ) : null}
              {onCheck ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onCheck(d.id)}
                >
                  <RefreshCwIcon /> {labels.check}
                </Button>
              ) : null}
            </div>
            {expanded ? (
              <div className="relative overflow-x-auto border-t">
                <table className="w-full text-sm">
                  <caption className="sr-only">{`${labels.records}: ${d.name}`}</caption>
                  <thead className="text-left text-xs text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 font-medium">{labels.status}</th>
                      <th className="px-3 py-2 font-medium">{labels.kind}</th>
                      <th className="px-3 py-2 font-medium">{labels.type}</th>
                      <th className="px-3 py-2 font-medium">{labels.name}</th>
                      <th className="px-3 py-2 font-medium">{labels.value}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.records.map((r) => (
                      <tr
                        key={`${r.kind}-${r.name}`}
                        className="border-t align-top"
                      >
                        <td className="px-3 py-2">
                          <span className="flex items-center gap-1.5 whitespace-nowrap">
                            {CHECK_ICON[r.status]} {labels.checks[r.status]}
                          </span>
                        </td>
                        <td className="px-3 py-2 font-medium whitespace-nowrap">
                          {r.kind}
                        </td>
                        <td className="px-3 py-2 font-mono text-xs">
                          {r.type}
                        </td>
                        <td className="px-3 py-2">
                          <span className="flex items-center gap-1 font-mono text-xs">
                            <span className="max-w-56 truncate">{r.name}</span>
                            <CopyButton
                              value={r.name}
                              label={fill(labels.copy, { what: labels.name })}
                            />
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <span className="flex items-start gap-1 font-mono text-xs">
                            <span className="max-w-96 break-all">
                              {r.value}
                            </span>
                            <CopyButton
                              value={r.value}
                              label={fill(labels.copy, { what: labels.value })}
                            />
                          </span>
                          {r.found ? (
                            <span className="mt-1 block font-mono text-xs break-all text-amber-700 dark:text-amber-400">
                              {fill(labels.found, { value: r.found })}
                            </span>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        )
      })}
    </section>
  )
}

/* ------------------------------------------------------------------------------------------
 * Principals
 * ---------------------------------------------------------------------------------------- */

export interface MailPrincipal {
  id: string
  kind: "individual" | "group" | "list"
  name: string
  email: string
  /** Bytes used and quota, for accounts. */
  used?: number
  quota?: number
  members?: number
  roles?: string[]
  disabled?: boolean
}

export interface MailPrincipalsLabels {
  title: string
  search: string
  kinds: Record<MailPrincipal["kind"] | "all", string>
  name: string
  email: string
  usage: string
  members: string
  disabled: string
  add: string
  enable: string
  disable: string
  remove: string
  empty: string
}

export const MAIL_PRINCIPALS_LABELS: MailPrincipalsLabels = {
  title: "Accounts",
  search: "Search accounts, groups and lists",
  kinds: {
    all: "All",
    individual: "Accounts",
    group: "Groups",
    list: "Mailing lists",
  },
  name: "Name",
  email: "Address",
  usage: "Storage",
  members: "{count} members",
  disabled: "Disabled",
  add: "New",
  enable: "Enable {name}",
  disable: "Disable {name}",
  remove: "Delete {name}",
  empty: "Nothing matches.",
}

/** Accounts, groups and mailing lists with search, a kind filter, storage and enable/disable/delete. */
export function MailPrincipals({
  principals,
  onAdd,
  onToggle,
  onRemove,
  labels: custom,
  className,
}: {
  principals: MailPrincipal[]
  onAdd?: (kind: MailPrincipal["kind"]) => void
  onToggle?: (id: string, disabled: boolean) => void
  onRemove?: (id: string) => void
  labels?: Partial<MailPrincipalsLabels>
  className?: string
}) {
  const labels = {
    ...MAIL_PRINCIPALS_LABELS,
    ...custom,
    kinds: { ...MAIL_PRINCIPALS_LABELS.kinds, ...custom?.kinds },
  }
  const [kind, setKind] = React.useState<MailPrincipal["kind"] | "all">("all")
  const [query, setQuery] = React.useState("")
  const q = query.toLowerCase()
  const shown = principals.filter(
    (p) =>
      (kind === "all" || p.kind === kind) &&
      (!q || p.name.toLowerCase().includes(q) || p.email.includes(q))
  )
  const gb = (b: number) => `${(b / 1e9).toFixed(1)} GB`
  return (
    <section
      aria-label={labels.title}
      className={cn("flex flex-col gap-3", className)}
    >
      <UnderlineTabs value={kind} onValueChange={setKind}>
        <UnderlineTabsList aria-label={labels.title}>
          {(Object.keys(labels.kinds) as (keyof typeof labels.kinds)[]).map(
            (k) => (
              <UnderlineTabsTrigger key={k} value={k}>
                {labels.kinds[k]}
              </UnderlineTabsTrigger>
            )
          )}
        </UnderlineTabsList>
      </UnderlineTabs>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex h-8 min-w-48 flex-1 items-center gap-2 rounded-lg border px-2.5">
          <SearchIcon className="size-4 text-muted-foreground" />
          <input
            type="search"
            aria-label={labels.search}
            placeholder={labels.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
        </label>
        {onAdd ? (
          <Button
            size="sm"
            onClick={() => onAdd(kind === "all" ? "individual" : kind)}
          >
            {labels.add}
          </Button>
        ) : null}
      </div>
      <ul className="flex flex-col divide-y rounded-lg border text-sm">
        {shown.length === 0 ? (
          <li className="p-3 text-muted-foreground">{labels.empty}</li>
        ) : null}
        {shown.map((p) => (
          <li
            key={p.id}
            className={cn(
              "flex flex-wrap items-center gap-3 p-3",
              p.disabled && "opacity-60"
            )}
          >
            {p.kind === "group" ? (
              <UsersIcon className="size-4 text-muted-foreground" />
            ) : p.kind === "list" ? (
              <ListIcon className="size-4 text-muted-foreground" />
            ) : (
              <UserIcon className="size-4 text-muted-foreground" />
            )}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-center gap-2 truncate font-medium">
                {p.name}
                {p.disabled ? (
                  <Badge variant="outline">{labels.disabled}</Badge>
                ) : null}
                {p.roles?.map((r) => (
                  <Badge key={r} variant="secondary">
                    {r}
                  </Badge>
                ))}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {p.email}
              </span>
            </span>
            {p.quota ? (
              <span
                className="flex w-40 flex-col gap-1 text-xs text-muted-foreground"
                title={labels.usage}
              >
                {gb(p.used ?? 0)} / {gb(p.quota)}
                <span className="h-1.5 rounded-full bg-muted">
                  <span
                    className={cn(
                      "block h-full rounded-full",
                      (p.used ?? 0) / p.quota > 0.9
                        ? "bg-destructive"
                        : "bg-primary"
                    )}
                    style={{
                      width: `${Math.min(100, ((p.used ?? 0) / p.quota) * 100)}%`,
                    }}
                  />
                </span>
              </span>
            ) : p.members !== undefined ? (
              <span className="text-xs text-muted-foreground">
                {fill(labels.members, { count: p.members })}
              </span>
            ) : null}
            {onToggle ? (
              <Switch
                size="sm"
                aria-label={fill(p.disabled ? labels.enable : labels.disable, {
                  name: p.name,
                })}
                checked={!p.disabled}
                onCheckedChange={(on) => onToggle(p.id, !on)}
              />
            ) : null}
            {onRemove ? (
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={fill(labels.remove, { name: p.name })}
                onClick={() => onRemove(p.id)}
              >
                <XIcon />
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------------------------------------
 * Queue
 * ---------------------------------------------------------------------------------------- */

export interface QueuedMessage {
  id: string
  from: string
  to: string[]
  size: number
  attempts: number
  nextRetry?: string
  /** The last SMTP answer. */
  lastError?: string
  status: "scheduled" | "temp-fail" | "perm-fail" | "sending"
}

export interface MailQueueLabels {
  title: string
  from: string
  to: string
  attempts: string
  nextRetry: string
  retry: string
  cancel: string
  retryAll: string
  empty: string
  status: Record<QueuedMessage["status"], string>
}

export const MAIL_QUEUE_LABELS: MailQueueLabels = {
  title: "Outbound queue",
  from: "From",
  to: "To",
  attempts: "{count} attempts",
  nextRetry: "next {date}",
  retry: "Retry now",
  cancel: "Cancel delivery",
  retryAll: "Retry all",
  empty: "The queue is empty.",
  status: {
    scheduled: "Scheduled",
    "temp-fail": "Deferred",
    "perm-fail": "Failed",
    sending: "Sending",
  },
}

const QUEUE_TONE: Record<QueuedMessage["status"], string> = {
  scheduled: "bg-muted text-muted-foreground",
  sending: "bg-sky-500/15 text-sky-700 dark:text-sky-400",
  "temp-fail": "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  "perm-fail": "bg-destructive/10 text-destructive",
}

/** The MTA's outbound queue: recipients, attempts, the last SMTP error; retry or cancel. */
export function MailQueue({
  messages,
  onRetry,
  onCancel,
  locale,
  labels: custom,
  className,
}: {
  messages: QueuedMessage[]
  onRetry: (ids: string[]) => void
  onCancel: (id: string) => void
  locale?: string
  labels?: Partial<MailQueueLabels>
  className?: string
}) {
  const labels = {
    ...MAIL_QUEUE_LABELS,
    ...custom,
    status: { ...MAIL_QUEUE_LABELS.status, ...custom?.status },
  }
  return (
    <section
      aria-label={labels.title}
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex items-center justify-between">
        <h3 className="font-medium">{labels.title}</h3>
        {messages.length ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onRetry(messages.map((m) => m.id))}
          >
            <RotateCwIcon /> {labels.retryAll}
          </Button>
        ) : null}
      </div>
      <ul className="flex flex-col divide-y rounded-lg border text-sm">
        {messages.length === 0 ? (
          <li className="p-3 text-muted-foreground">{labels.empty}</li>
        ) : null}
        {messages.map((m) => (
          <li key={m.id} className="flex flex-wrap items-start gap-3 p-3">
            <span
              className={cn(
                "rounded px-1.5 py-0.5 text-xs font-medium",
                QUEUE_TONE[m.status]
              )}
            >
              {labels.status[m.status]}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate">
                <span className="text-muted-foreground">{labels.from}</span>{" "}
                {m.from} → {m.to.join(", ")}
              </span>
              {m.lastError ? (
                <code
                  className="truncate font-mono text-xs text-muted-foreground"
                  title={m.lastError}
                >
                  {m.lastError}
                </code>
              ) : null}
              <span className="text-xs text-muted-foreground">
                {fill(labels.attempts, { count: m.attempts })}
                {m.nextRetry
                  ? ` · ${fill(labels.nextRetry, { date: fmt(m.nextRetry, locale) })}`
                  : ""}
              </span>
            </span>
            <span className="flex gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={labels.retry}
                title={labels.retry}
                onClick={() => onRetry([m.id])}
              >
                <RotateCwIcon />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={labels.cancel}
                title={labels.cancel}
                onClick={() => onCancel(m.id)}
              >
                <XIcon />
              </Button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------------------------------------
 * DMARC and TLS reports
 * ---------------------------------------------------------------------------------------- */

/** One row of a DMARC aggregate report (RFC 7489): a source IP and its results. */
export interface DmarcRecord {
  reporter: string
  sourceIp: string
  /** Reverse DNS or the sender's name. */
  source?: string
  count: number
  dkim: "pass" | "fail"
  spf: "pass" | "fail"
  disposition: "none" | "quarantine" | "reject"
}

/** A TLS-RPT (RFC 8460) summary per reporter and policy. */
export interface TlsReport {
  reporter: string
  policy: "sts" | "tlsa" | "no-policy-found"
  success: number
  failure: number
  /** Failure types and counts. */
  failures?: { type: string; count: number }[]
}

export interface MailReportsLabels {
  title: string
  dmarc: string
  tls: string
  messages: string
  passRate: string
  failing: string
  bySource: string
  disposition: string
  reporter: string
  source: string
  count: string
  results: string
  policy: string
  sessions: string
  tlsSuccess: string
  failureTypes: string
  dispositions: Record<DmarcRecord["disposition"], string>
}

export const MAIL_REPORTS_LABELS: MailReportsLabels = {
  title: "Reports",
  dmarc: "DMARC",
  tls: "TLS-RPT",
  messages: "Messages",
  passRate: "DMARC pass rate",
  failing: "Failing messages",
  bySource: "Messages by source",
  disposition: "Disposition",
  reporter: "Reporter",
  source: "Source",
  count: "Messages",
  results: "DKIM / SPF",
  policy: "Policy",
  sessions: "TLS sessions",
  tlsSuccess: "TLS success rate",
  failureTypes: "Failure types",
  dispositions: {
    none: "Delivered",
    quarantine: "Quarantined",
    reject: "Rejected",
  },
}

/** DMARC aggregate and TLS-RPT reports: totals, charts (bar, donut) and the raw rows. */
export function MailReports({
  dmarc,
  tls,
  locale,
  labels: custom,
  className,
}: {
  dmarc: DmarcRecord[]
  tls: TlsReport[]
  locale?: string
  labels?: Partial<MailReportsLabels>
  className?: string
}) {
  const labels = {
    ...MAIL_REPORTS_LABELS,
    ...custom,
    dispositions: {
      ...MAIL_REPORTS_LABELS.dispositions,
      ...custom?.dispositions,
    },
  }
  const [tab, setTab] = React.useState<"dmarc" | "tls">("dmarc")
  const nf = new Intl.NumberFormat(locale ?? "en-US")
  const pf = new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
    maximumFractionDigits: 1,
  })
  const total = dmarc.reduce((s, r) => s + r.count, 0)
  const pass = dmarc
    .filter((r) => r.dkim === "pass" || r.spf === "pass")
    .reduce((s, r) => s + r.count, 0)
  const bySource = new Map<string, number>()
  for (const r of dmarc)
    bySource.set(
      r.source ?? r.sourceIp,
      (bySource.get(r.source ?? r.sourceIp) ?? 0) + r.count
    )
  const disp = (["none", "quarantine", "reject"] as const).map((d, i) => ({
    key: d,
    label: labels.dispositions[d],
    value: dmarc
      .filter((r) => r.disposition === d)
      .reduce((s, r) => s + r.count, 0),
    color: ["var(--chart-2)", "var(--chart-4)", "var(--destructive)"][i],
  }))
  const tlsOk = tls.reduce((s, r) => s + r.success, 0)
  const tlsAll = tlsOk + tls.reduce((s, r) => s + r.failure, 0)
  const failTypes = new Map<string, number>()
  for (const r of tls)
    for (const f of r.failures ?? [])
      failTypes.set(f.type, (failTypes.get(f.type) ?? 0) + f.count)
  return (
    <section
      aria-label={labels.title}
      className={cn("flex flex-col gap-4", className)}
    >
      <UnderlineTabs value={tab} onValueChange={setTab}>
        <UnderlineTabsList aria-label={labels.title}>
          {(["dmarc", "tls"] as const).map((t) => (
            <UnderlineTabsTrigger key={t} value={t}>
              {labels[t]}
            </UnderlineTabsTrigger>
          ))}
        </UnderlineTabsList>
      </UnderlineTabs>
      {tab === "dmarc" ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard label={labels.messages} value={nf.format(total)} />
            <StatCard
              label={labels.passRate}
              value={pf.format(total ? pass / total : 0)}
            />
            <StatCard label={labels.failing} value={nf.format(total - pass)} />
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            <BarChartCard
              title={labels.bySource}
              data={[...bySource.entries()]
                .sort((a, b) => b[1] - a[1])
                .slice(0, 8)
                .map(([k, v]) => ({ key: k, label: k, value: v }))}
              orientation="horizontal"
              formatValue={(v) => nf.format(v)}
            />
            <DonutChartCard
              title={labels.disposition}
              data={disp}
              formatValue={(v) => nf.format(v)}
            />
          </div>
          <div className="relative overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">{labels.source}</th>
                  <th className="px-3 py-2 font-medium">{labels.reporter}</th>
                  <th className="px-3 py-2 text-right font-medium">
                    {labels.count}
                  </th>
                  <th className="px-3 py-2 font-medium">{labels.results}</th>
                  <th className="px-3 py-2 font-medium">
                    {labels.disposition}
                  </th>
                </tr>
              </thead>
              <tbody>
                {dmarc.map((r, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-3 py-2">
                      <span className="font-mono text-xs">{r.sourceIp}</span>{" "}
                      {r.source ? (
                        <span className="text-muted-foreground">
                          {r.source}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2">{r.reporter}</td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {nf.format(r.count)}
                    </td>
                    <td className="px-3 py-2">
                      <span className="flex gap-1">
                        {(["dkim", "spf"] as const).map((k) => (
                          <Badge
                            key={k}
                            variant={
                              r[k] === "pass" ? "secondary" : "destructive"
                            }
                            className="font-mono text-[10px] uppercase"
                          >
                            {k} {r[k]}
                          </Badge>
                        ))}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      {labels.dispositions[r.disposition]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <StatCard label={labels.sessions} value={nf.format(tlsAll)} />
            <StatCard
              label={labels.tlsSuccess}
              value={pf.format(tlsAll ? tlsOk / tlsAll : 0)}
            />
          </div>
          <BarChartCard
            title={labels.failureTypes}
            data={[...failTypes.entries()].map(([k, v]) => ({
              key: k,
              label: k,
              value: v,
            }))}
            orientation="horizontal"
          />
          <ul className="flex flex-col divide-y rounded-lg border text-sm">
            {tls.map((r, i) => (
              <li key={i} className="flex flex-wrap items-center gap-3 p-3">
                <span className="min-w-0 flex-1 truncate">{r.reporter}</span>
                <Badge variant="outline" className="font-mono">
                  {r.policy}
                </Badge>
                <span className="flex items-center gap-1 text-xs text-emerald-700 tabular-nums dark:text-emerald-400">
                  <CircleCheckIcon className="size-3.5" />{" "}
                  {nf.format(r.success)}
                </span>
                <span className="flex items-center gap-1 text-xs text-destructive tabular-nums">
                  <CircleAlertIcon className="size-3.5" />{" "}
                  {nf.format(r.failure)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------------------------------
 * Delivery log
 * ---------------------------------------------------------------------------------------- */

export interface DeliveryEvent {
  id: string
  time: string
  direction: "in" | "out"
  from: string
  to: string
  /** `delivered`, `deferred`, `bounced`, `rejected`, `spam`. */
  result: "delivered" | "deferred" | "bounced" | "rejected" | "spam"
  /** Remote host or the SMTP reply. */
  detail?: string
}

export interface DeliveryLogLabels {
  time: string
  direction: string
  from: string
  to: string
  result: string
  detail: string
  empty: string
  in: string
  out: string
  results: Record<DeliveryEvent["result"], string>
}

export const DELIVERY_LOG_LABELS: DeliveryLogLabels = {
  time: "Time",
  direction: "Dir.",
  from: "From",
  to: "To",
  result: "Result",
  detail: "Detail",
  empty: "No deliveries in this period.",
  in: "in",
  out: "out",
  results: {
    delivered: "delivered",
    deferred: "deferred",
    bounced: "bounced",
    rejected: "rejected",
    spam: "spam",
  },
}

const RESULT_TONE: Record<DeliveryEvent["result"], Tone> = {
  delivered: "success",
  deferred: "warning",
  bounced: "danger",
  rejected: "danger",
  spam: "warning",
}

/** SMTP deliveries in and out as a log table (`LogTable`). */
export function DeliveryLog({
  events,
  locale,
  labels: custom,
}: {
  events: DeliveryEvent[]
  locale?: string
  labels?: Partial<DeliveryLogLabels>
}) {
  const labels = {
    ...DELIVERY_LOG_LABELS,
    ...custom,
    results: { ...DELIVERY_LOG_LABELS.results, ...custom?.results },
  }
  const rows: LogRow[] = events.map((e) => ({
    key: e.id,
    tone: RESULT_TONE[e.result],
    toneLabel: labels.results[e.result],
    cells: [
      new Intl.DateTimeFormat(locale ?? "en-US", {
        timeStyle: "medium",
      }).format(new Date(e.time)),
      e.direction === "in" ? labels.in : labels.out,
      e.from,
      e.to,
      labels.results[e.result],
      e.detail ?? "",
    ],
  }))
  return (
    <LogTable
      columns={[
        { label: labels.time },
        { label: labels.direction },
        { label: labels.from, className: "max-w-56" },
        { label: labels.to, className: "max-w-56" },
        { label: labels.result },
        { label: labels.detail, className: "max-w-80" },
      ]}
      rows={rows}
      empty={labels.empty}
    />
  )
}

/* ------------------------------------------------------------------------------------------
 * Spam filter settings
 * ---------------------------------------------------------------------------------------- */

export interface SpamFilterSettings {
  /** Score from which mail goes to Spam. */
  spamThreshold: number
  /** Score from which mail is rejected at SMTP time. */
  rejectThreshold: number
  bayes: boolean
  /** Learn from users' "Report spam" / "Not spam". */
  autoLearn: boolean
  greylisting: boolean
  dnsbl: string[]
  /** Last 24 h. */
  stats?: { scanned: number; spam: number; rejected: number }
}

export interface SpamFilterOverviewLabels {
  title: string
  spamThreshold: string
  rejectThreshold: string
  bayes: string
  autoLearn: string
  greylisting: string
  dnsbl: string
  scanned: string
  spam: string
  rejected: string
}

export const SPAM_FILTER_OVERVIEW_LABELS: SpamFilterOverviewLabels = {
  title: "Spam filter",
  spamThreshold: "Move to Spam from score",
  rejectThreshold: "Reject from score",
  bayes: "Bayes classifier",
  autoLearn: "Learn from users' reports",
  greylisting: "Greylisting",
  dnsbl: "DNS blocklists",
  scanned: "Scanned (24 h)",
  spam: "Spam",
  rejected: "Rejected",
}

/** The spam filter's thresholds, switches, blocklists and last-day numbers. */
export function SpamFilterOverview({
  value,
  onChange,
  locale,
  labels: custom,
  className,
}: {
  value: SpamFilterSettings
  onChange: (value: SpamFilterSettings) => void
  locale?: string
  labels?: Partial<SpamFilterOverviewLabels>
  className?: string
}) {
  const labels = { ...SPAM_FILTER_OVERVIEW_LABELS, ...custom }
  const nf = new Intl.NumberFormat(locale ?? "en-US")
  const set = (p: Partial<SpamFilterSettings>) => onChange({ ...value, ...p })
  return (
    <section
      aria-label={labels.title}
      className={cn("flex flex-col gap-4", className)}
    >
      {value.stats ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard
            label={labels.scanned}
            value={nf.format(value.stats.scanned)}
          />
          <StatCard label={labels.spam} value={nf.format(value.stats.spam)} />
          <StatCard
            label={labels.rejected}
            value={nf.format(value.stats.rejected)}
          />
        </div>
      ) : null}
      <div className="grid gap-3 rounded-lg border p-4 text-sm sm:grid-cols-2">
        {(["spamThreshold", "rejectThreshold"] as const).map((k) => (
          <label key={k} className="flex items-center justify-between gap-3">
            <span>{labels[k]}</span>
            <Input
              type="number"
              step={0.5}
              value={value[k]}
              onChange={(e) => set({ [k]: Number(e.target.value) })}
              className="h-8 w-20"
            />
          </label>
        ))}
        {(["bayes", "autoLearn", "greylisting"] as const).map((k) => (
          <label key={k} className="flex items-center justify-between gap-3">
            <span>{labels[k]}</span>
            <Switch
              checked={value[k]}
              onCheckedChange={(v) => set({ [k]: v })}
            />
          </label>
        ))}
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="flex items-center gap-1.5">
            <ShieldIcon className="size-3.5 text-muted-foreground" />{" "}
            {labels.dnsbl}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {value.dnsbl.map((d) => (
              <Badge key={d} variant="outline" className="font-mono">
                {d}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
