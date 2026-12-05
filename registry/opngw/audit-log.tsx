"use client"

import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  SearchIcon,
} from "lucide-react"
import * as React from "react"

import { StatusBadge } from "@/components/opngw/status-badge"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

/** One event of the audit log. */
export interface AuditEvent {
  id: string
  /** ISO timestamp. */
  at: string
  actor: string
  /** Machine name, e.g. `member.invite`. */
  action: string
  /** Human text, e.g. "Invited member". */
  summary: string
  target?: string
  ip?: string
  result: "success" | "failure"
  /** Extra fields shown when the row is expanded. */
  details?: Record<string, string>
}

/** The filters of the audit log. */
export interface AuditFilters {
  query: string
  actor: string
  action: string
  result: "" | "success" | "failure"
}

/** The texts of the audit log. */
export interface AuditLogLabels {
  search: string
  actor: string
  allActors: string
  action: string
  allActions: string
  result: string
  allResults: string
  success: string
  failure: string
  export: string
  empty: string
  time: string
  event: string
  ip: string
  details: string
  previous: string
  next: string
  /** `{from}`, `{to}`, `{total}`. */
  range: string
  id: string
}

export const AUDIT_LOG_LABELS: AuditLogLabels = {
  search: "Search events",
  actor: "Actor",
  allActors: "All actors",
  action: "Action",
  allActions: "All actions",
  result: "Result",
  allResults: "All results",
  success: "Success",
  failure: "Failed",
  export: "Export CSV",
  empty: "No events match the filters.",
  time: "Time",
  event: "Event",
  ip: "IP address",
  details: "Show details",
  previous: "Previous page",
  next: "Next page",
  range: "{from}–{to} of {total}",
  id: "Event id",
}

const EMPTY: AuditFilters = { query: "", actor: "", action: "", result: "" }

/**
 * An audit log page: filters (search, actor, action, result) in one row, the events grouped by
 * day with time, actor, what happened to which target, IP and result; a row expands to its
 * details. Paging is controlled (`page`, `pageSize`, `onPageChange`, so the application keeps it in
 * the URL) and filters can be (`filters`, `onFiltersChange`) for a server-side search; without them
 * the component filters the given events itself. `onExport` receives the filtered events.
 */
export function AuditLog({
  events,
  filters: filtersProp,
  onFiltersChange,
  page: pageProp,
  pageSize = 20,
  total: totalProp,
  onPageChange,
  onExport,
  locale = "en",
  timeZone = "UTC",
  labels: custom,
  className,
}: {
  events: AuditEvent[]
  filters?: AuditFilters
  onFiltersChange?: (filters: AuditFilters) => void
  /** 1-based. */
  page?: number
  pageSize?: number
  /** Total for server-side paging; defaults to the filtered count. */
  total?: number
  onPageChange?: (page: number) => void
  onExport?: (events: AuditEvent[]) => void
  locale?: string
  timeZone?: string
  labels?: Partial<AuditLogLabels>
  className?: string
}) {
  const labels = { ...AUDIT_LOG_LABELS, ...custom }
  const [filtersState, setFiltersState] = React.useState(EMPTY)
  const filters = filtersProp ?? filtersState
  const [pageState, setPageState] = React.useState(1)
  const page = pageProp ?? pageState
  const [open, setOpen] = React.useState<string | null>(null)
  const setFilters = (next: AuditFilters) => {
    setFiltersState(next)
    onFiltersChange?.(next)
    setPage(1)
  }
  const setPage = (next: number) => {
    setPageState(next)
    onPageChange?.(next)
  }
  const actors = [...new Set(events.map((e) => e.actor))].sort()
  const actions = [
    ...new Map(events.map((e) => [e.action, e.summary])).entries(),
  ]
  const q = filters.query.trim().toLowerCase()
  const serverSide = totalProp !== undefined
  const filtered = serverSide
    ? events
    : events.filter(
        (e) =>
          (!filters.actor || e.actor === filters.actor) &&
          (!filters.action || e.action === filters.action) &&
          (!filters.result || e.result === filters.result) &&
          (!q ||
            [e.summary, e.target, e.actor, e.ip, e.action]
              .join(" ")
              .toLowerCase()
              .includes(q))
      )
  const total = totalProp ?? filtered.length
  const rows = serverSide
    ? filtered
    : filtered.slice((page - 1) * pageSize, page * pageSize)
  const day = new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone })
  const time = new Intl.DateTimeFormat(locale, {
    timeStyle: "medium",
    timeZone,
  })
  const groups: { day: string; events: AuditEvent[] }[] = []
  for (const e of rows) {
    const d = day.format(Date.parse(e.at))
    const last = groups[groups.length - 1]
    if (last?.day === d) last.events.push(e)
    else groups.push({ day: d, events: [e] })
  }
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(total, page * pageSize)
  return (
    <div
      data-slot="audit-log"
      className={cn("flex min-w-0 flex-col gap-4", className)}
    >
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={filters.query}
            onChange={(e) => setFilters({ ...filters, query: e.target.value })}
            placeholder={labels.search}
            aria-label={labels.search}
            className="pl-8"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <NativeSelect
            aria-label={labels.actor}
            value={filters.actor}
            onChange={(e) => setFilters({ ...filters, actor: e.target.value })}
          >
            <NativeSelectOption value="">{labels.allActors}</NativeSelectOption>
            {actors.map((a) => (
              <NativeSelectOption key={a} value={a}>
                {a}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <NativeSelect
            aria-label={labels.action}
            value={filters.action}
            onChange={(e) => setFilters({ ...filters, action: e.target.value })}
          >
            <NativeSelectOption value="">
              {labels.allActions}
            </NativeSelectOption>
            {actions.map(([value, text]) => (
              <NativeSelectOption key={value} value={value}>
                {text}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <NativeSelect
            aria-label={labels.result}
            value={filters.result}
            onChange={(e) =>
              setFilters({
                ...filters,
                result: e.target.value as AuditFilters["result"],
              })
            }
          >
            <NativeSelectOption value="">
              {labels.allResults}
            </NativeSelectOption>
            <NativeSelectOption value="success">
              {labels.success}
            </NativeSelectOption>
            <NativeSelectOption value="failure">
              {labels.failure}
            </NativeSelectOption>
          </NativeSelect>
          {onExport && (
            <Button variant="outline" onClick={() => onExport(filtered)}>
              <DownloadIcon data-icon="inline-start" />
              {labels.export}
            </Button>
          )}
        </div>
      </div>
      {groups.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border">
          {groups.map((g) => (
            <section key={g.day} aria-label={g.day}>
              <h3 className="sticky top-0 border-b bg-muted/60 px-4 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur">
                {g.day}
              </h3>
              <ul className="divide-y">
                {g.events.map((e) => {
                  const expanded = open === e.id
                  return (
                    <li key={e.id}>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-label={`${labels.details}: ${e.summary}`}
                        onClick={() => setOpen(expanded ? null : e.id)}
                        className="grid w-full grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 text-left text-sm outline-none hover:bg-muted/50 focus-visible:bg-muted/50 sm:grid-cols-[5.5rem_minmax(0,1fr)_8rem_auto]"
                      >
                        <time
                          dateTime={e.at}
                          className="font-mono text-xs text-muted-foreground tabular-nums"
                        >
                          {time.format(Date.parse(e.at))}
                        </time>
                        <span className="flex min-w-0 items-center gap-2">
                          <UserAvatar
                            name={e.actor}
                            email={`${e.actor}@audit`}
                            className="size-6 shrink-0"
                          />
                          <span className="min-w-0 truncate">
                            <span className="font-medium">{e.actor}</span>{" "}
                            <span className="text-muted-foreground">
                              {e.summary.toLowerCase()}
                            </span>{" "}
                            {e.target && (
                              <span className="font-medium">{e.target}</span>
                            )}
                          </span>
                        </span>
                        <span className="hidden font-mono text-xs text-muted-foreground sm:block">
                          {e.ip}
                        </span>
                        <span className="flex items-center gap-2">
                          {e.result === "failure" && (
                            <StatusBadge tone="danger">
                              {labels.failure}
                            </StatusBadge>
                          )}
                          <ChevronDownIcon
                            aria-hidden
                            className={cn(
                              "size-4 text-muted-foreground transition-transform",
                              expanded && "rotate-180"
                            )}
                          />
                        </span>
                      </button>
                      {expanded && (
                        <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-1 bg-muted/30 px-4 py-3 text-xs">
                          {Object.entries({
                            [labels.id]: e.id,
                            [labels.action]: e.action,
                            [labels.ip]: e.ip ?? "–",
                            [labels.result]:
                              e.result === "success"
                                ? labels.success
                                : labels.failure,
                            ...e.details,
                          }).map(([k, v]) => (
                            <React.Fragment key={k}>
                              <dt className="text-muted-foreground">{k}</dt>
                              <dd className="font-mono break-all">{v}</dd>
                            </React.Fragment>
                          ))}
                        </dl>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
        <span className="tabular-nums">
          {labels.range
            .replace("{from}", from.toLocaleString(locale))
            .replace("{to}", to.toLocaleString(locale))
            .replace("{total}", total.toLocaleString(locale))}
        </span>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.previous}
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.next}
            disabled={to >= total}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRightIcon />
          </Button>
        </div>
      </div>
    </div>
  )
}
