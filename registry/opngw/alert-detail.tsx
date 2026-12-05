"use client"

import * as React from "react"
import {
  BanIcon,
  NetworkIcon,
  SearchIcon,
  ShieldCheckIcon,
  Trash2Icon,
} from "lucide-react"

import { countryName, flagEmoji } from "@/components/opngw/analytics-format"
import {
  DECISION_LIST_LABELS,
  DecisionTable,
  type DecisionListLabels,
} from "@/components/opngw/decision-list"
import { JsonViewer } from "@/components/opngw/json-viewer"
import { LogTable } from "@/components/opngw/log-table"
import {
  ALERT_STATUS_LABELS,
  AlertStatusBadge,
  SEVERITY_LABELS,
  SeverityBadge,
} from "@/components/opngw/security-badges"
import {
  fillLabel,
  formatAs,
  formatDateTime,
  rangeOf,
  useNow,
  type AlertStatus,
  type SecurityAlert,
  type SecurityDecision,
  type SecuritySeverity,
} from "@/components/opngw/security-format"
import type { Tone } from "@/components/opngw/status-badge"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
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
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

/** One event of the bucket that overflowed: its time and parsed fields. */
export interface AlertEvent {
  at: number
  meta: Record<string, string>
}

/** A raw log line that fed the alert. */
export interface AlertLogLine {
  at: number
  line: string
  tone?: Tone
}

/** A ban request of the detail's actions. */
export interface AlertBanInput {
  scope: "ip" | "range"
  value: string
  /** Milliseconds. */
  duration: number
}

/** The texts of the alert detail. */
export interface AlertDetailLabels {
  source: string
  range: string
  network: string
  country: string
  machine: string
  time: string
  events: string
  eventsTab: string
  logsTab: string
  payloadTab: string
  decisionsTab: string
  eventTime: string
  logTime: string
  logLine: string
  noEvents: string
  noLogs: string
  noDecisions: string
  payload: string
  copy: string
  duration: string
  durations: { value: number; label: string }[]
  banIp: string
  banRange: string
  allowlist: string
  inspectIp: string
  delete: string
  deleteTitle: string
  deleteDescription: string
  cancel: string
  confirmDelete: string
  severities: Record<SecuritySeverity, string>
  statuses: Record<AlertStatus, string>
  decisions: Partial<DecisionListLabels>
}

const HOUR = 3_600_000

export const ALERT_DETAIL_LABELS: AlertDetailLabels = {
  source: "Source",
  range: "Range",
  network: "AS",
  country: "Country",
  machine: "Machine",
  time: "Time",
  events: "Events",
  eventsTab: "Events ({count})",
  logsTab: "Log lines",
  payloadTab: "Payload",
  decisionsTab: "Decisions ({count})",
  eventTime: "Time",
  logTime: "Time",
  logLine: "Line",
  noEvents: "No events recorded",
  noLogs: "No log lines kept",
  noDecisions: "No decisions were taken for this alert",
  payload: "Alert payload",
  copy: "Copy JSON",
  duration: "Ban duration",
  durations: [
    { value: HOUR, label: "1 hour" },
    { value: 4 * HOUR, label: "4 hours" },
    { value: 24 * HOUR, label: "24 hours" },
    { value: 7 * 24 * HOUR, label: "7 days" },
  ],
  banIp: "Ban IP",
  banRange: "Ban {range}",
  allowlist: "Allowlist",
  inspectIp: "IP reputation",
  delete: "Delete alert",
  deleteTitle: "Delete this alert?",
  deleteDescription:
    "The alert and its events are removed. Decisions taken for it stay active.",
  cancel: "Cancel",
  confirmDelete: "Delete",
  severities: SEVERITY_LABELS,
  statuses: ALERT_STATUS_LABELS,
  decisions: {},
}

/**
 * The detail of one alert: scenario, severity and status, the source with range, country and AS,
 * the machine and time; tabs with the events that triggered it (their parsed fields), the raw log
 * lines (log-table), the JSON payload (json-viewer) and the decisions taken (with countdowns).
 * Actions as callbacks: ban the IP or its range for a chosen duration, allowlist, delete the
 * alert (confirmed), and open the IP's reputation.
 */
export function AlertDetail({
  alert,
  events = [],
  logLines = [],
  payload,
  decisions = [],
  onBan,
  onAllowlist,
  onDelete,
  onInspectIp,
  now,
  initialNow,
  locale = "en-US",
  labels: custom,
  className,
}: {
  alert: SecurityAlert
  events?: AlertEvent[]
  logLines?: AlertLogLine[]
  /** The raw alert as stored, shown as JSON. */
  payload?: unknown
  /** Decisions taken for this alert. */
  decisions?: SecurityDecision[]
  onBan?: (input: AlertBanInput) => void
  onAllowlist?: (value: string) => void
  onDelete?: () => void
  onInspectIp?: (ip: string) => void
  /** The clock of the countdowns (stable function; defaults to Date.now). */
  now?: () => number
  initialNow?: number
  locale?: string
  labels?: Partial<AlertDetailLabels>
  className?: string
}) {
  const labels = { ...ALERT_DETAIL_LABELS, ...custom }
  const current = useNow(now, initialNow, 1_000)
  const id = React.useId()
  const [duration, setDuration] = React.useState(
    labels.durations[1]?.value ?? 4 * HOUR
  )
  const [confirming, setConfirming] = React.useState(false)
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const time = new Intl.DateTimeFormat(locale ?? "en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  })
  const ip = alert.source.ip
  const range = alert.source.range ?? (ip ? rangeOf(ip) : undefined)
  const metaKeys = [...new Set(events.flatMap((e) => Object.keys(e.meta)))]
  const active = decisions.filter((d) => d.expiresAt > current)

  const facts: [string, React.ReactNode][] = [
    [
      labels.source,
      <span key="s" className="font-mono">
        {ip ?? range}
      </span>,
    ],
    [
      labels.range,
      <span key="r" className="font-mono">
        {range ?? "—"}
      </span>,
    ],
    [
      labels.country,
      alert.source.country
        ? `${flagEmoji(alert.source.country)} ${countryName(alert.source.country, locale)}`
        : "—",
    ],
    [
      labels.network,
      formatAs(alert.source.asNumber, alert.source.asName) || "—",
    ],
    [
      labels.machine,
      <span key="m" className="font-mono">
        {alert.machine}
      </span>,
    ],
    [labels.events, number.format(alert.events)],
    [
      labels.time,
      <time key="t" dateTime={new Date(alert.createdAt).toISOString()}>
        {formatDateTime(alert.createdAt, locale)}
      </time>,
    ],
  ]

  return (
    <div
      data-slot="alert-detail"
      className={cn("flex min-w-0 flex-col gap-4", className)}
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge severity={alert.severity} labels={labels.severities} />
          <AlertStatusBadge status={alert.status} labels={labels.statuses} />
        </div>
        <h2 className="font-mono text-lg font-semibold break-all">
          {alert.scenario}
        </h2>
        {alert.message && (
          <p className="text-sm text-muted-foreground">{alert.message}</p>
        )}
      </div>

      <Card className="py-0">
        <CardContent className="p-0">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-border sm:grid-cols-4">
            {facts.map(([term, value]) => (
              <div key={term} className="min-w-0 bg-card px-3 py-2">
                <dt className="text-xs text-muted-foreground">{term}</dt>
                <dd className="truncate text-sm">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      {(onBan || onAllowlist || onDelete || onInspectIp) && (
        <div className="flex flex-wrap items-end gap-2">
          {onBan && (
            <>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`${id}-duration`}
                  className="text-xs text-muted-foreground"
                >
                  {labels.duration}
                </label>
                <NativeSelect
                  id={`${id}-duration`}
                  value={String(duration)}
                  onChange={(e) => setDuration(Number(e.target.value))}
                >
                  {labels.durations.map((d) => (
                    <NativeSelectOption key={d.value} value={String(d.value)}>
                      {d.label}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
              {ip && (
                <Button
                  variant="destructive"
                  onClick={() => onBan({ scope: "ip", value: ip, duration })}
                >
                  <BanIcon />
                  {labels.banIp}
                </Button>
              )}
              {range && (
                <Button
                  variant="outline"
                  onClick={() =>
                    onBan({ scope: "range", value: range, duration })
                  }
                >
                  <NetworkIcon />
                  {fillLabel(labels.banRange, { range })}
                </Button>
              )}
            </>
          )}
          {onAllowlist && (ip ?? range) && (
            <Button
              variant="outline"
              onClick={() => onAllowlist((ip ?? range)!)}
            >
              <ShieldCheckIcon />
              {labels.allowlist}
            </Button>
          )}
          {onInspectIp && ip && (
            <Button variant="outline" onClick={() => onInspectIp(ip)}>
              <SearchIcon />
              {labels.inspectIp}
            </Button>
          )}
          {onDelete && (
            <>
              <Button
                variant="ghost"
                className="ml-auto text-destructive"
                onClick={() => setConfirming(true)}
              >
                <Trash2Icon />
                {labels.delete}
              </Button>
              <AlertDialog open={confirming} onOpenChange={setConfirming}>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{labels.deleteTitle}</AlertDialogTitle>
                    <AlertDialogDescription>
                      {labels.deleteDescription}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{labels.cancel}</AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      onClick={() => {
                        setConfirming(false)
                        onDelete()
                      }}
                    >
                      {labels.confirmDelete}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </div>
      )}

      <UnderlineTabs defaultValue={active.length ? "decisions" : "events"}>
        <UnderlineTabsList>
          <UnderlineTabsTrigger value="events">
            {fillLabel(labels.eventsTab, {
              count: number.format(events.length),
            })}
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="logs">
            {labels.logsTab}
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="payload">
            {labels.payloadTab}
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="decisions">
            {fillLabel(labels.decisionsTab, {
              count: number.format(active.length),
            })}
          </UnderlineTabsTrigger>
        </UnderlineTabsList>
        <UnderlineTabsContent value="events">
          {events.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {labels.noEvents}
            </p>
          ) : (
            <div className="max-h-96 overflow-auto rounded-lg border">
              <Table className="font-mono text-xs">
                <TableHeader className="sticky top-0 bg-background">
                  <TableRow>
                    <TableHead className="sticky left-0 z-10 bg-background">
                      {labels.eventTime}
                    </TableHead>
                    {metaKeys.map((k) => (
                      <TableHead key={k}>{k}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {events.map((e, i) => (
                    <TableRow key={i}>
                      <TableCell className="sticky left-0 bg-background tabular-nums">
                        {time.format(e.at)}
                      </TableCell>
                      {metaKeys.map((k) => (
                        <TableCell key={k} className="max-w-64 truncate">
                          {e.meta[k] ?? ""}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </UnderlineTabsContent>
        <UnderlineTabsContent value="logs">
          <div className="max-h-96 overflow-auto rounded-lg border">
            <LogTable
              empty={labels.noLogs}
              columns={[{ label: labels.logTime }, { label: labels.logLine }]}
              rows={logLines.map((l, i) => ({
                key: String(i),
                tone: l.tone ?? "neutral",
                cells: [
                  <span key="t" className="tabular-nums">
                    {time.format(l.at)}
                  </span>,
                  l.line,
                ],
              }))}
            />
          </div>
        </UnderlineTabsContent>
        <UnderlineTabsContent value="payload">
          <JsonViewer
            value={payload ?? alert}
            label={labels.payload}
            copyLabel={labels.copy}
            defaultOpen={2}
            className="max-h-96 overflow-auto"
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="decisions">
          <DecisionTable
            decisions={active}
            now={current}
            empty={labels.noDecisions}
            locale={locale}
            labels={{ ...DECISION_LIST_LABELS, ...labels.decisions }}
          />
        </UnderlineTabsContent>
      </UnderlineTabs>
    </div>
  )
}
