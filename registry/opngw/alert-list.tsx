"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, SearchIcon } from "lucide-react"

import {
  ALERT_STATUS_LABELS,
  AlertStatusBadge,
  SEVERITY_LABELS,
  SeverityBadge,
  SourceAddress,
} from "@/components/opngw/security-badges"
import {
  fillLabel,
  formatAgo,
  formatAs,
  formatDateTime,
  useNow,
  type AlertStatus,
  type SecurityAlert,
  type SecuritySeverity,
} from "@/components/opngw/security-format"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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

/** The texts of the alert list. */
export interface AlertListLabels {
  search: string
  allStatuses: string
  allSeverities: string
  status: string
  severity: string
  scenario: string
  source: string
  network: string
  events: string
  machine: string
  time: string
  empty: string
  noMatch: string
  open: string
  range: string
  previous: string
  next: string
  severities: Record<SecuritySeverity, string>
  statuses: Record<AlertStatus, string>
  /** The accessible name of the card list that replaces the table on narrow widths. */
  label: string
}

export const ALERT_LIST_LABELS: AlertListLabels = {
  search: "Search scenario, IP, AS or machine",
  allStatuses: "All statuses",
  allSeverities: "All severities",
  status: "Status",
  severity: "Severity",
  scenario: "Scenario",
  source: "Source",
  network: "AS",
  events: "Events",
  machine: "Machine",
  time: "Time",
  empty: "No alerts",
  noMatch: "No alerts match the filters",
  label: "Alerts",
  open: "Open alert {scenario} from {source}",
  range: "{from}–{to} of {total}",
  previous: "Previous page",
  next: "Next page",
  severities: SEVERITY_LABELS,
  statuses: ALERT_STATUS_LABELS,
}

const matches = (a: SecurityAlert, q: string) =>
  !q ||
  [
    a.scenario,
    a.source.ip,
    a.source.range,
    a.source.country,
    a.source.asName,
    a.source.asNumber ? `AS${a.source.asNumber}` : undefined,
    a.machine,
  ].some((v) => v?.toLowerCase().includes(q))

/**
 * Alerts like the CrowdSec console's alert list: severity, scenario (`crowdsecurity/http-probing`),
 * source address or range with its flag, AS name and number, event count, the machine that raised
 * it, time and status. Search and status/severity filters run in the browser over `alerts`;
 * selecting a row calls `onSelect`. Paged by `pageSize`. Below 42rem of its own width (a container
 * query) the rows turn into cards.
 */
export function AlertList({
  alerts,
  onSelect,
  selectedId,
  pageSize = 25,
  now,
  initialNow,
  locale = "en-US",
  labels: custom,
  className,
}: {
  alerts: SecurityAlert[]
  onSelect?: (alert: SecurityAlert) => void
  /** Highlights the row of the alert shown next to the list. */
  selectedId?: string
  pageSize?: number
  /** The clock for "5 min ago" (stable function; defaults to Date.now). */
  now?: () => number
  /** The time on the server and in the first render. */
  initialNow?: number
  locale?: string
  labels?: Partial<AlertListLabels>
  className?: string
}) {
  const labels = { ...ALERT_LIST_LABELS, ...custom }
  const current = useNow(now, initialNow, 30_000)
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState<AlertStatus | "">("")
  const [severity, setSeverity] = React.useState<SecuritySeverity | "">("")
  const [page, setPage] = React.useState(0)
  const number = new Intl.NumberFormat(locale ?? "en-US")

  const q = query.trim().toLowerCase()
  const filtered = alerts.filter(
    (a) =>
      (!status || a.status === status) &&
      (!severity || a.severity === severity) &&
      matches(a, q)
  )
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages - 1)
  const shown = filtered.slice(safePage * pageSize, (safePage + 1) * pageSize)

  return (
    <div
      data-slot="alert-list"
      className={cn("@container/alerts flex flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-48 flex-1">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(0)
            }}
            placeholder={labels.search}
            aria-label={labels.search}
            className="pl-8"
          />
        </div>
        <NativeSelect
          aria-label={labels.status}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as AlertStatus | "")
            setPage(0)
          }}
        >
          <NativeSelectOption value="">{labels.allStatuses}</NativeSelectOption>
          {(Object.keys(labels.statuses) as AlertStatus[]).map((s) => (
            <NativeSelectOption key={s} value={s}>
              {labels.statuses[s]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label={labels.severity}
          value={severity}
          onChange={(e) => {
            setSeverity(e.target.value as SecuritySeverity | "")
            setPage(0)
          }}
        >
          <NativeSelectOption value="">
            {labels.allSeverities}
          </NativeSelectOption>
          {(Object.keys(labels.severities) as SecuritySeverity[]).map((s) => (
            <NativeSelectOption key={s} value={s}>
              {labels.severities[s]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <ul
        aria-label={labels.label}
        className="flex flex-col divide-y rounded-lg border @2xl/alerts:hidden"
      >
        {shown.length === 0 && (
          <li className="flex h-24 items-center justify-center px-4 text-center text-sm text-muted-foreground">
            {alerts.length ? labels.noMatch : labels.empty}
          </li>
        )}
        {shown.map((a) => {
          const source = a.source.ip ?? a.source.range ?? ""
          return (
            <li
              key={a.id}
              data-state={a.id === selectedId ? "selected" : undefined}
              className={cn(
                "flex min-w-0 flex-col gap-1.5 p-3 data-[state=selected]:bg-muted",
                onSelect && "cursor-pointer"
              )}
              onClick={() => onSelect?.(a)}
            >
              <div className="flex items-center gap-2">
                <SeverityBadge
                  severity={a.severity}
                  labels={labels.severities}
                />
                <AlertStatusBadge status={a.status} labels={labels.statuses} />
                <time
                  dateTime={new Date(a.createdAt).toISOString()}
                  title={formatDateTime(a.createdAt, locale)}
                  className="ml-auto shrink-0 text-xs whitespace-nowrap text-muted-foreground"
                >
                  {formatAgo(a.createdAt, current, locale)}
                </time>
              </div>
              {onSelect ? (
                <button
                  type="button"
                  title={a.scenario}
                  className="block min-h-8 max-w-full truncate rounded-sm text-left font-mono text-xs outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={fillLabel(labels.open, {
                    scenario: a.scenario,
                    source,
                  })}
                  onClick={(e) => {
                    e.stopPropagation()
                    onSelect(a)
                  }}
                >
                  {a.scenario}
                </button>
              ) : (
                <span
                  title={a.scenario}
                  className="block truncate font-mono text-xs"
                >
                  {a.scenario}
                </span>
              )}
              <div className="flex min-w-0 items-center justify-between gap-2 text-sm">
                <span className="min-w-0 truncate">
                  <SourceAddress
                    value={source}
                    country={a.source.country}
                    locale={locale}
                  />
                </span>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                  {number.format(a.events)} {labels.events}
                </span>
              </div>
            </li>
          )
        })}
      </ul>
      <div className="hidden overflow-x-auto rounded-lg border @2xl/alerts:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{labels.severity}</TableHead>
              <TableHead>{labels.scenario}</TableHead>
              <TableHead>{labels.source}</TableHead>
              <TableHead className="hidden lg:table-cell">
                {labels.network}
              </TableHead>
              <TableHead className="text-right">{labels.events}</TableHead>
              <TableHead className="hidden md:table-cell">
                {labels.machine}
              </TableHead>
              <TableHead>{labels.time}</TableHead>
              <TableHead>{labels.status}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="h-24 text-center text-muted-foreground"
                >
                  {alerts.length ? labels.noMatch : labels.empty}
                </TableCell>
              </TableRow>
            )}
            {shown.map((a) => {
              const source = a.source.ip ?? a.source.range ?? ""
              return (
                <TableRow
                  key={a.id}
                  data-state={a.id === selectedId ? "selected" : undefined}
                  className={cn(onSelect && "cursor-pointer")}
                  onClick={() => onSelect?.(a)}
                >
                  <TableCell>
                    <SeverityBadge
                      severity={a.severity}
                      labels={labels.severities}
                    />
                  </TableCell>
                  <TableCell className="max-w-72">
                    {onSelect ? (
                      <button
                        type="button"
                        className="block max-w-full truncate rounded-sm text-left font-mono text-xs outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                        aria-label={fillLabel(labels.open, {
                          scenario: a.scenario,
                          source,
                        })}
                        onClick={(e) => {
                          e.stopPropagation()
                          onSelect(a)
                        }}
                      >
                        {a.scenario}
                      </button>
                    ) : (
                      <span className="block truncate font-mono text-xs">
                        {a.scenario}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <SourceAddress
                      value={source}
                      country={a.source.country}
                      locale={locale}
                    />
                  </TableCell>
                  <TableCell className="hidden max-w-48 truncate text-xs text-muted-foreground lg:table-cell">
                    {formatAs(a.source.asNumber, a.source.asName)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {number.format(a.events)}
                  </TableCell>
                  <TableCell className="hidden font-mono text-xs md:table-cell">
                    {a.machine}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    <time
                      dateTime={new Date(a.createdAt).toISOString()}
                      title={formatDateTime(a.createdAt, locale)}
                    >
                      {formatAgo(a.createdAt, current, locale)}
                    </time>
                  </TableCell>
                  <TableCell>
                    <AlertStatusBadge
                      status={a.status}
                      labels={labels.statuses}
                    />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
      {filtered.length > pageSize && (
        <div className="flex items-center justify-end gap-2 text-sm text-muted-foreground">
          <span className="tabular-nums" aria-live="polite">
            {fillLabel(labels.range, {
              from: number.format(safePage * pageSize + 1),
              to: number.format(
                Math.min(filtered.length, (safePage + 1) * pageSize)
              ),
              total: number.format(filtered.length),
            })}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.previous}
            disabled={safePage === 0}
            onClick={() => setPage(safePage - 1)}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.next}
            disabled={safePage >= pages - 1}
            onClick={() => setPage(safePage + 1)}
          >
            <ChevronRightIcon />
          </Button>
        </div>
      )}
    </div>
  )
}
