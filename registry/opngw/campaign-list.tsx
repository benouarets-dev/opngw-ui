"use client"

import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "lucide-react"
import * as React from "react"

import {
  type Campaign,
  CAMPAIGN_STATUS_LABELS,
  CAMPAIGN_STATUS_TONES,
  type CampaignStatus,
  fmt,
  formatCount,
  formatNewsletterDate,
  formatRate,
} from "@/components/opngw/newsletter-shared"
import { StatusBadge } from "@/components/opngw/status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

/** The texts of the campaign list. */
export interface CampaignListLabels {
  title: string
  newCampaign: string
  filters: string
  search: string
  status: string
  allStatuses: string
  statuses: Record<CampaignStatus, string>
  campaign: string
  audience: string
  recipients: string
  date: string
  opens: string
  clicks: string
  /** `{date}`. */
  scheduledFor: string
  /** `{date}`. */
  sentAt: string
  /** `{date}`. */
  editedAt: string
  empty: string
  /** `{from}`, `{to}`, `{total}`. */
  range: string
  pages: string
  previous: string
  next: string
  apply: string
}

export const CAMPAIGN_LIST_LABELS: CampaignListLabels = {
  title: "Campaigns",
  newCampaign: "New campaign",
  filters: "Filter campaigns",
  search: "Search campaigns",
  status: "Status",
  allStatuses: "All statuses",
  statuses: CAMPAIGN_STATUS_LABELS,
  campaign: "Campaign",
  audience: "Audience",
  recipients: "Recipients",
  date: "Date",
  opens: "Opens",
  clicks: "Clicks",
  scheduledFor: "Scheduled for {date}",
  sentAt: "Sent {date}",
  editedAt: "Edited {date}",
  empty: "No campaigns match.",
  range: "{from}–{to} of {total}",
  pages: "Pages",
  previous: "Previous page",
  next: "Next page",
  apply: "Apply",
}

/** The filters of the campaign list. */
export interface CampaignFilters {
  query: string
  status: CampaignStatus | ""
}

const STATUSES: CampaignStatus[] = ["draft", "scheduled", "sending", "sent"]

/**
 * The campaigns of a newsletter: status as a badge with dot and text, audience, recipients, the
 * scheduled or sent time, and open and click rates from the campaign's `totals` ("–" until it
 * sends; no figure is invented). `campaignHref` (with `{id}`) links each campaign, `newHref` the
 * create button; `linkAs` takes Next.js `Link`.
 *
 * Without callbacks it filters and pages the given campaigns itself. Server-first (URL mode):
 * `filterHref` makes the filter row a GET form (`?q=&status=`; `params` stay as hidden fields,
 * the status select submits on change) and `pageHref` (a URL with `{page}`) with `page`,
 * `pageSize` and `total` makes previous/next links. Callbacks: `onFiltersChange`,
 * `onPageChange`.
 */
export function CampaignList({
  campaigns,
  filters: filtersProp,
  onFiltersChange,
  filterHref,
  params,
  page: pageProp,
  pageSize = 20,
  total: totalProp,
  onPageChange,
  pageHref,
  campaignHref,
  newHref,
  linkAs: LinkAs = "a",
  locale = "en-US",
  timeZone = "UTC",
  labels: custom,
  className,
}: {
  /** The campaigns (one page of them with server-side paging). */
  campaigns: Campaign[]
  /** The filters (controlled), e.g. from the URL. */
  filters?: CampaignFilters
  /** Called with the new filters; the page resets to 1. */
  onFiltersChange?: (filters: CampaignFilters) => void
  /** URL mode: the filter row becomes a GET form to this path (`""` = the current page). */
  filterHref?: string
  /** URL mode: query parameters the filter form keeps. */
  params?: Record<string, string | undefined>
  /** 1-based. */
  page?: number
  /** Campaigns per page. */
  pageSize?: number
  /** The total for server-side paging; defaults to the filtered count. */
  total?: number
  /** Called with the new page. */
  onPageChange?: (page: number) => void
  /** URL paging: a page's URL with `{page}` in it. */
  pageHref?: string
  /** A campaign's URL with `{id}` in it, e.g. `/newsletter/campaigns/{id}`. */
  campaignHref?: string
  /** The create button's URL. */
  newHref?: string
  /** The link component, e.g. Next.js `Link` (a client reference). */
  linkAs?: React.ElementType
  /** BCP 47 locale of the numbers and dates. */
  locale?: string
  /** IANA time zone of the dates. */
  timeZone?: string
  /** Texts; see `CAMPAIGN_LIST_LABELS`. */
  labels?: Partial<CampaignListLabels>
  className?: string
}) {
  const labels = {
    ...CAMPAIGN_LIST_LABELS,
    ...custom,
    statuses: { ...CAMPAIGN_LIST_LABELS.statuses, ...custom?.statuses },
  }
  const urlMode = filterHref !== undefined
  const [filtersState, setFiltersState] = React.useState<CampaignFilters>({
    query: "",
    status: "",
  })
  const filters = filtersProp ?? filtersState
  const [pageState, setPageState] = React.useState(1)
  const page = pageProp ?? pageState
  const serverSide =
    urlMode || onFiltersChange !== undefined || totalProp !== undefined
  const filtered = serverSide
    ? campaigns
    : campaigns.filter(
        (c) =>
          (!filters.status || c.status === filters.status) &&
          (!filters.query ||
            `${c.name} ${c.subject} ${c.audience}`
              .toLowerCase()
              .includes(filters.query.toLowerCase()))
      )
  const total = totalProp ?? filtered.length
  const rows =
    totalProp !== undefined || pageHref !== undefined
      ? filtered
      : filtered.slice((page - 1) * pageSize, page * pageSize)
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(total, (page - 1) * pageSize + rows.length)
  const setFilters = (next: CampaignFilters) => {
    setFiltersState(next)
    onFiltersChange?.(next)
    setPageState(1)
    onPageChange?.(1)
  }
  const setPage = (next: number) => {
    setPageState(next)
    onPageChange?.(next)
  }
  const pageLink = (n: number) => pageHref?.replace("{page}", String(n))
  const date = (iso?: string) => formatNewsletterDate(iso, locale, timeZone)
  const when = (c: Campaign) =>
    c.status === "scheduled" && c.scheduledAt
      ? fmt(labels.scheduledFor, { date: date(c.scheduledAt) })
      : (c.status === "sent" || c.status === "sending") && c.sentAt
        ? fmt(labels.sentAt, { date: date(c.sentAt) })
        : fmt(labels.editedAt, { date: date(c.updatedAt) })
  const rate = (part: number | undefined, c: Campaign) =>
    c.totals && part !== undefined
      ? formatRate(part, c.totals.delivered, locale)
      : "–"
  const Filters = urlMode ? "form" : "div"

  const pageButton = (target: number, enabled: boolean, next: boolean) => {
    const Icon = next ? ChevronRightIcon : ChevronLeftIcon
    const label = next ? labels.next : labels.previous
    const href = pageLink(target)
    if (href !== undefined)
      return enabled ? (
        <Button
          variant="outline"
          size="icon-sm"
          nativeButton={false}
          render={<LinkAs href={href} aria-label={label} />}
        >
          <Icon />
        </Button>
      ) : (
        <Button variant="outline" size="icon-sm" disabled aria-label={label}>
          <Icon />
        </Button>
      )
    return (
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label={label}
        disabled={!enabled}
        onClick={() => setPage(target)}
      >
        <Icon />
      </Button>
    )
  }

  return (
    <div
      data-slot="campaign-list"
      className={cn(
        "@container/campaigns flex min-w-0 flex-col gap-4",
        className
      )}
    >
      <div className="flex flex-col gap-2 @2xl/campaigns:flex-row @2xl/campaigns:items-center">
        <Filters
          key={urlMode ? JSON.stringify(filters) : undefined}
          {...(urlMode
            ? { role: "search", action: filterHref, method: "get" }
            : { role: "group" })}
          aria-label={labels.filters}
          className="flex flex-1 flex-col gap-2 @md/campaigns:flex-row"
        >
          {urlMode &&
            Object.entries(params ?? {}).map(([k, v]) =>
              v === undefined ? null : (
                <input key={k} type="hidden" name={k} value={v} />
              )
            )}
          <Input
            type="search"
            aria-label={labels.search}
            placeholder={labels.search}
            className="@md/campaigns:max-w-72"
            {...(urlMode
              ? { name: "q", defaultValue: filters.query }
              : {
                  value: filters.query,
                  onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                    setFilters({ ...filters, query: e.target.value }),
                })}
          />
          <NativeSelect
            aria-label={labels.status}
            {...(urlMode
              ? {
                  name: "status",
                  defaultValue: filters.status,
                  onChange: (e: React.ChangeEvent<HTMLSelectElement>) =>
                    e.target.form?.requestSubmit(),
                }
              : {
                  value: filters.status,
                  onChange: (e: React.ChangeEvent<HTMLSelectElement>) =>
                    setFilters({
                      ...filters,
                      status: e.target.value as CampaignFilters["status"],
                    }),
                })}
          >
            <NativeSelectOption value="">
              {labels.allStatuses}
            </NativeSelectOption>
            {STATUSES.map((s) => (
              <NativeSelectOption key={s} value={s}>
                {labels.statuses[s]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          {urlMode && (
            <Button type="submit" variant="outline">
              {labels.apply}
            </Button>
          )}
        </Filters>
        {newHref && (
          <Button nativeButton={false} render={<LinkAs href={newHref} />}>
            <PlusIcon data-icon="inline-start" />
            {labels.newCampaign}
          </Button>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      ) : (
        <ul
          aria-label={labels.title}
          className="divide-y overflow-hidden rounded-xl border bg-card"
        >
          <li
            aria-hidden
            className="hidden gap-4 bg-muted/40 px-4 py-2 text-xs font-medium text-muted-foreground @3xl/campaigns:grid @3xl/campaigns:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_6rem_5rem_5rem]"
          >
            <span>{labels.campaign}</span>
            <span>{labels.audience}</span>
            <span className="text-right">{labels.recipients}</span>
            <span className="text-right">{labels.opens}</span>
            <span className="text-right">{labels.clicks}</span>
          </li>
          {rows.map((c) => {
            const href = campaignHref?.replace("{id}", encodeURIComponent(c.id))
            return (
              <li
                key={c.id}
                className="grid gap-2 px-4 py-3 text-sm @3xl/campaigns:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_6rem_5rem_5rem] @3xl/campaigns:items-center @3xl/campaigns:gap-4"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    {href ? (
                      <LinkAs
                        href={href}
                        className="truncate font-medium underline-offset-4 hover:underline"
                      >
                        {c.name}
                      </LinkAs>
                    ) : (
                      <span className="truncate font-medium">{c.name}</span>
                    )}
                    <StatusBadge
                      tone={CAMPAIGN_STATUS_TONES[c.status]}
                      pulse={c.status === "sending"}
                    >
                      {labels.statuses[c.status]}
                    </StatusBadge>
                  </div>
                  <span className="truncate text-muted-foreground">
                    {c.subject}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {when(c)}
                  </span>
                </div>
                <span className="truncate text-muted-foreground">
                  <span className="text-xs @3xl/campaigns:hidden">
                    {labels.audience}:{" "}
                  </span>
                  {c.audience}
                </span>
                <dl className="grid grid-cols-3 gap-2 text-xs @3xl/campaigns:contents @3xl/campaigns:text-sm">
                  {(
                    [
                      [
                        labels.recipients,
                        c.recipients !== undefined
                          ? formatCount(c.recipients, locale)
                          : "–",
                      ],
                      [labels.opens, rate(c.totals?.opens, c)],
                      [labels.clicks, rate(c.totals?.clicks, c)],
                    ] as const
                  ).map(([term, value]) => (
                    <div
                      key={term}
                      className="flex flex-col @3xl/campaigns:text-right"
                    >
                      <dt className="text-muted-foreground @3xl/campaigns:sr-only">
                        {term}
                      </dt>
                      <dd className="tabular-nums">{value}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            )
          })}
        </ul>
      )}

      {total > pageSize && (
        <nav
          aria-label={labels.pages}
          className="flex items-center justify-between gap-2 text-sm text-muted-foreground"
        >
          <span className="tabular-nums">
            {fmt(labels.range, { from, to, total })}
          </span>
          <div className="flex gap-1">
            {pageButton(page - 1, page > 1, false)}
            {pageButton(page + 1, to < total, true)}
          </div>
        </nav>
      )}
    </div>
  )
}
