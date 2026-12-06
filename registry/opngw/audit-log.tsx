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
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** One event of the audit log. */
export interface AuditEvent {
  /** Stable id, shown in the details. */
  id: string
  /** ISO timestamp. */
  at: string
  /** Who did it (a name or a service account). */
  actor: string
  /** Machine name, e.g. `member.invite`. */
  action: string
  /** Human text, e.g. "Invited member". */
  summary: string
  /** What it was done to, e.g. an application name. */
  target?: string
  /** Address of the request. */
  ip?: string
  /** Whether it worked; failures are marked. */
  result: "success" | "failure"
  /** Extra fields shown when the row is expanded. */
  details?: Record<string, string>
}

/** The filters of the audit log. */
export interface AuditFilters {
  /** Free text over summary, target, actor, IP and action. */
  query: string
  /** An actor, or `""` for all. */
  actor: string
  /** An action, or `""` for all. */
  action: string
  /** A result, or `""` for all. */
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
  /** Accessible name of the loading placeholder. */
  loading?: string
  /** Accessible name of the filter row. */
  filters?: string
  /** Accessible name of the page links (URL paging). */
  pages?: string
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
  loading: "Loading events",
  filters: "Filter events",
  pages: "Pages",
}

/** The URL parameters of the filters in URL mode (`filterHref`). */
export interface AuditLogParamNames {
  query: string
  actor: string
  action: string
  result: string
}

export const AUDIT_LOG_PARAM_NAMES: AuditLogParamNames = {
  query: "q",
  actor: "actor",
  action: "action",
  result: "result",
}

const EMPTY: AuditFilters = { query: "", actor: "", action: "", result: "" }

/**
 * An audit log page: filters (search, actor, action, result) in one row, the events grouped by
 * day with time, actor, what happened to which target, IP and result; a row expands to its
 * details. Paging is controlled (`page`, `pageSize`, `onPageChange`, so the application keeps it in
 * the URL) and filters can be (`filters`, `onFiltersChange`) for a server-side search; without them
 * the component filters the given events itself. `onExport` receives the filtered events.
 * `loading` shows placeholder rows; `error` replaces the list with a message (e.g. an `InlineAlert`).
 *
 * Server-first (URL mode): a Server Component page reads the filters and the page from its
 * `searchParams`, loads one page of events and passes plain data, no callbacks. `filterHref` turns the filter row into a GET form to that path (`?q=&actor=&action=&result=`,
 * names in `paramNames`; `params` are kept as hidden fields). Selects submit on change, the search
 * on Enter; a new filter drops the page. `formAs` takes Next.js `Form` for client navigation.
 * `pageHref` (a URL with `{page}`, e.g. `/audit?actor=mara&page={page}`) with `page`, `pageSize`
 * and `total` makes previous/next links; for cursor paging pass `previousHref` and `nextHref`
 * (null = none) and leave out `total` to hide the range. `actors` and `actions` list the choices
 * of the selects (one page does not know them all); `exportHref` links the export (e.g. a CSV
 * route); `linkAs` takes Next.js `Link` as a client reference (a `"use client"` re-export).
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
  locale = "en-US",
  timeZone = "UTC",
  loading = false,
  error,
  labels: custom,
  className,
  filterHref,
  formAs: FormAs = "form",
  params,
  paramNames,
  pageHref,
  previousHref,
  nextHref,
  actors: actorsProp,
  actions: actionsProp,
  exportHref,
  linkAs: LinkAs = "a",
}: {
  /** The events, newest first (one page of them with server-side paging). */
  events: AuditEvent[]
  /** The filters (controlled), e.g. from the URL. */
  filters?: AuditFilters
  /** Called with the new filters; the page resets to 1. */
  onFiltersChange?: (filters: AuditFilters) => void
  /** 1-based. */
  page?: number
  /** Events per page. */
  pageSize?: number
  /** Total for server-side paging; defaults to the filtered count. */
  total?: number
  /** Called with the new page. */
  onPageChange?: (page: number) => void
  /** Adds the export button; receives the filtered events. */
  onExport?: (events: AuditEvent[]) => void
  /** BCP 47 locale for the dates. */
  locale?: string
  /** IANA time zone of the dates and day groups. */
  timeZone?: string
  /** Shows placeholder rows instead of the events. */
  loading?: boolean
  /** Replaces the list, e.g. with an `InlineAlert` and a retry button. */
  error?: React.ReactNode
  /** Texts; defaults to `AUDIT_LOG_LABELS`. */
  labels?: Partial<AuditLogLabels>
  /** Classes for the root. */
  className?: string
  /** URL mode: the filter row becomes a GET form to this path (`""` = the current page). */
  filterHref?: string
  /** URL mode: the form component, e.g. Next.js `Form` for client navigation. */
  formAs?: React.ElementType
  /** URL mode: query parameters the filter form keeps (tab, view). */
  params?: Record<string, string | undefined>
  /** URL mode: the filters' parameter names; see `AUDIT_LOG_PARAM_NAMES`. */
  paramNames?: Partial<AuditLogParamNames>
  /** URL paging: a page's URL with `{page}` in it; previous/next become links. */
  pageHref?: string
  /** Cursor paging: the previous page's URL; null on the first page. */
  previousHref?: string | null
  /** Cursor paging: the next page's URL; null on the last page. */
  nextHref?: string | null
  /** The actors of the actor select; defaults to those of `events`. */
  actors?: string[]
  /** The actions of the action select; defaults to those of `events`. */
  actions?: { value: string; label: string }[]
  /** A link for the export button (e.g. a CSV route), instead of `onExport`. */
  exportHref?: string
  /** The link component of the URL mode, e.g. Next.js `Link`. */
  linkAs?: React.ElementType
}) {
  const labels = { ...AUDIT_LOG_LABELS, ...custom }
  const names = { ...AUDIT_LOG_PARAM_NAMES, ...paramNames }
  const urlFilters = filterHref !== undefined
  const cursorPaging = previousHref !== undefined || nextHref !== undefined
  const [filtersState, setFiltersState] = React.useState(EMPTY)
  const filters = filtersProp ?? filtersState
  const [pageState, setPageState] = React.useState(1)
  const page = pageProp ?? pageState
  const [open, setOpen] = React.useState<string | null>(null)
  const baseId = React.useId()
  const setFilters = (next: AuditFilters) => {
    setFiltersState(next)
    onFiltersChange?.(next)
    setPage(1)
  }
  const setPage = (next: number) => {
    setPageState(next)
    onPageChange?.(next)
  }
  const actors = actorsProp ?? [...new Set(events.map((e) => e.actor))].sort()
  const actions: [string, string][] = actionsProp
    ? actionsProp.map((a) => [a.value, a.label])
    : [...new Map(events.map((e) => [e.action, e.summary])).entries()]
  const q = filters.query.trim().toLowerCase()
  const serverSide = totalProp !== undefined || cursorPaging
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
  const day = new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "full",
    timeZone,
  })
  const time = new Intl.DateTimeFormat(locale ?? "en-US", {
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
  const pageLink = (n: number) => pageHref?.replace("{page}", String(n))
  const prevLink = cursorPaging
    ? previousHref
    : pageHref !== undefined && page > 1
      ? pageLink(page - 1)
      : pageHref !== undefined
        ? null
        : undefined
  const nextLink = cursorPaging
    ? nextHref
    : pageHref !== undefined && to < total
      ? pageLink(page + 1)
      : pageHref !== undefined
        ? null
        : undefined
  // In URL mode the selects submit their form; otherwise they set the filters.
  const change =
    (key: keyof AuditFilters) =>
    (
      e:
        | React.ChangeEvent<HTMLInputElement>
        | React.ChangeEvent<HTMLSelectElement>
    ) => {
      if (urlFilters) {
        if (e.target instanceof HTMLSelectElement)
          e.target.form?.requestSubmit()
        return
      }
      setFilters({ ...filters, [key]: e.target.value } as AuditFilters)
    }
  const control = (key: keyof AuditFilters) =>
    urlFilters
      ? {
          name: names[key],
          defaultValue: filters[key],
          onChange: change(key),
        }
      : { value: filters[key], onChange: change(key) }
  const Filters = urlFilters ? FormAs : "div"
  return (
    <div
      data-slot="audit-log"
      className={cn("@container/audit flex min-w-0 flex-col gap-4", className)}
    >
      <Filters
        key={urlFilters ? JSON.stringify(filters) : undefined}
        {...(urlFilters
          ? {
              role: "search",
              action: filterHref,
              method: "get",
            }
          : { role: "group" })}
        aria-label={labels.filters}
        className="flex flex-col gap-2 @4xl/audit:flex-row @4xl/audit:items-center"
      >
        {urlFilters &&
          Object.entries(params ?? {}).map(([k, v]) =>
            v === undefined ? null : (
              <input key={k} type="hidden" name={k} value={v} />
            )
          )}
        <div className="relative flex-1">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            {...control("query")}
            placeholder={labels.search}
            aria-label={labels.search}
            className="pl-8"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 @xl/audit:flex">
          <NativeSelect aria-label={labels.actor} {...control("actor")}>
            <NativeSelectOption value="">{labels.allActors}</NativeSelectOption>
            {actors.map((a) => (
              <NativeSelectOption key={a} value={a}>
                {a}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <NativeSelect aria-label={labels.action} {...control("action")}>
            <NativeSelectOption value="">
              {labels.allActions}
            </NativeSelectOption>
            {actions.map(([value, text]) => (
              <NativeSelectOption key={value} value={value}>
                {text}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <NativeSelect aria-label={labels.result} {...control("result")}>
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
          {onExport ? (
            <Button variant="outline" onClick={() => onExport(filtered)}>
              <DownloadIcon data-icon="inline-start" />
              {labels.export}
            </Button>
          ) : (
            exportHref && (
              <Button
                variant="outline"
                nativeButton={false}
                render={<a href={exportHref} download />}
              >
                <DownloadIcon data-icon="inline-start" />
                {labels.export}
              </Button>
            )
          )}
          {urlFilters && (
            <button type="submit" className="sr-only">
              {labels.search}
            </button>
          )}
        </div>
      </Filters>
      {error ? (
        error
      ) : loading ? (
        <div
          role="status"
          aria-busy
          aria-label={labels.loading}
          className="divide-y overflow-hidden rounded-xl border"
        >
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2.5">
              <Skeleton className="h-4 w-14" />
              <Skeleton className="size-6 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="hidden h-4 w-24 sm:block" />
            </div>
          ))}
        </div>
      ) : groups.length === 0 ? (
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
                        aria-controls={`${baseId}-${e.id}`}
                        title={labels.details}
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
                          {e.result === "failure" ? (
                            <StatusBadge tone="danger">
                              {labels.failure}
                            </StatusBadge>
                          ) : (
                            <span className="sr-only">{labels.success}</span>
                          )}
                          <ChevronDownIcon
                            aria-hidden
                            className={cn(
                              "size-4 text-muted-foreground transition-transform motion-reduce:transition-none",
                              expanded && "rotate-180"
                            )}
                          />
                        </span>
                      </button>
                      {expanded && (
                        <dl
                          id={`${baseId}-${e.id}`}
                          className="grid grid-cols-[minmax(0,8rem)_1fr] gap-x-4 gap-y-1 bg-muted/30 px-4 py-3 text-xs"
                        >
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
          {cursorPaging && totalProp === undefined
            ? null
            : labels.range
                .replace("{from}", from.toLocaleString(locale ?? "en-US"))
                .replace("{to}", to.toLocaleString(locale ?? "en-US"))
                .replace("{total}", total.toLocaleString(locale ?? "en-US"))}
        </span>
        {prevLink !== undefined || nextLink !== undefined ? (
          <nav aria-label={labels.pages} className="flex gap-1">
            {[
              { href: prevLink, label: labels.previous, Icon: ChevronLeftIcon },
              { href: nextLink, label: labels.next, Icon: ChevronRightIcon },
            ].map(({ href, label, Icon }) =>
              href && !loading ? (
                <Button
                  key={label}
                  variant="outline"
                  size="icon-sm"
                  aria-label={label}
                  nativeButton={false}
                  render={<LinkAs href={href} />}
                >
                  <Icon />
                </Button>
              ) : (
                <Button
                  key={label}
                  variant="outline"
                  size="icon-sm"
                  aria-label={label}
                  disabled
                >
                  <Icon />
                </Button>
              )
            )}
          </nav>
        ) : (
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={labels.previous}
              disabled={loading || page <= 1}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={labels.next}
              disabled={loading || to >= total}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRightIcon />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
