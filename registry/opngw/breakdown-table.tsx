"use client"

import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  Maximize2Icon,
  SearchIcon,
} from "lucide-react"
import * as React from "react"

import { fillLabel, flagEmoji } from "@/components/opngw/analytics-format"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** One ranked value of a dimension. */
export interface BreakdownRow {
  /** The raw value; what a click filters on ("/pricing", "DE", "google.com"). */
  value: string
  /** Shown instead of `value`, e.g. a country name. */
  label?: React.ReactNode
  /** The ranked number (visitors, pageviews, events). */
  count: number
  /** An optional second number, e.g. pageviews next to visitors. */
  secondary?: number
}

/** One tab: a dimension with its rows. */
export interface BreakdownTab {
  /** The dimension key the filter uses: `page`, `referrer`, `country`, … */
  dimension: string
  label: string
  rows: BreakdownRow[]
  /** The header of the count column; `labels.visitors` by default. */
  countLabel?: string
  /** The header of the secondary column, if the rows have one. */
  secondaryLabel?: string
  /** The 100 % of the share bar; the sum of the counts by default. */
  total?: number
}

/** The texts of the breakdown table. */
export interface BreakdownTableLabels {
  visitors: string
  share: string
  details: string
  /** Dialog description: `{count}` values. */
  detailsDescription: string
  search: string
  noResults: string
  empty: string
  previous: string
  next: string
  /** `{from}`–`{to}` of `{total}`. */
  range: string
  /** Accessible name of a row's filter button: `{value}`. */
  filter: string
  direct: string
}

export const BREAKDOWN_TABLE_LABELS: BreakdownTableLabels = {
  visitors: "Visitors",
  share: "Share",
  details: "Details",
  detailsDescription: "{count} values. Select one to filter the dashboard.",
  search: "Search",
  noResults: "No matching values",
  empty: "No data",
  previous: "Previous page",
  next: "Next page",
  range: "{from}–{to} of {total}",
  filter: "Filter by {value}",
  direct: "Direct / none",
}

type SortKey = "label" | "count" | "secondary"

/** The share bar behind a row, in the theme's first chart colour. */
function ShareBar({ share }: { share: number }) {
  return (
    <span
      aria-hidden
      className="absolute inset-y-0.5 left-0 rounded-md"
      style={{
        width: `${Math.max(0.5, share * 100)}%`,
        background: "color-mix(in oklch, var(--chart-1) 16%, transparent)",
      }}
    />
  )
}

/**
 * The ranked list of a web-analytics dashboard, like Umami's: one dimension per tab (pages,
 * entry and exit pages, referrers, UTM tags, countries, regions, cities, browsers, OS, devices,
 * screen sizes, languages, events), each row with a share bar behind it. Countries get their flag,
 * referrers a favicon through `favicon`. Clicking a row calls `onSelect` (add it as a filter);
 * "Details" opens the full list with search, sort and pages. Prop-driven.
 */
export function BreakdownTable({
  tabs,
  tab: tabProp,
  defaultTab,
  onTabChange,
  onSelect,
  active = [],
  limit = 8,
  pageSize = 20,
  favicon,
  icon,
  title,
  locale = "en-US",
  labels: custom,
  className,
}: {
  tabs: BreakdownTab[]
  /** The dimension of the shown tab (controlled). */
  tab?: string
  defaultTab?: string
  onTabChange?: (dimension: string) => void
  /** A row was clicked: add `dimension = value` as a filter. */
  onSelect?: (dimension: string, value: string) => void
  /** Values already filtered on, marked in the list. */
  active?: { dimension: string; value: string }[]
  /** Rows in the card; the rest is in the details dialog. */
  limit?: number
  pageSize?: number
  /** The favicon URL of a referrer domain, e.g. from your own icon proxy. */
  favicon?: (domain: string) => string | undefined
  /** A custom icon in front of a row; overrides flags and favicons. */
  icon?: (dimension: string, row: BreakdownRow) => React.ReactNode
  /** Shown left of the tabs. */
  title?: React.ReactNode
  /** Formats the numbers. */
  locale?: string
  labels?: Partial<BreakdownTableLabels>
  className?: string
}) {
  const labels = { ...BREAKDOWN_TABLE_LABELS, ...custom }
  const [tabState, setTabState] = React.useState(
    defaultTab ?? tabs[0]?.dimension ?? ""
  )
  const current =
    tabs.find((t) => t.dimension === (tabProp ?? tabState)) ?? tabs[0]
  const [open, setOpen] = React.useState(false)
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const percent = new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
    maximumFractionDigits: 1,
  })
  if (!current) return null
  const total =
    current.total ?? current.rows.reduce((sum, r) => sum + r.count, 0)
  const rows = [...current.rows].sort((a, b) => b.count - a.count)
  const isActive = (value: string) =>
    active.some((a) => a.dimension === current.dimension && a.value === value)

  const lead = (row: BreakdownRow) => {
    if (icon) return icon(current.dimension, row)
    if (current.dimension === "country") {
      const flag = flagEmoji(row.value)
      return flag ? (
        <span aria-hidden className="text-sm leading-none">
          {flag}
        </span>
      ) : null
    }
    if (current.dimension === "referrer" && favicon && row.value) {
      const src = favicon(row.value)
      return src ? (
        // eslint-disable-next-line @next/next/no-img-element -- a remote favicon of any size
        <img
          src={src}
          alt=""
          width={16}
          height={16}
          loading="lazy"
          className="size-4 shrink-0 rounded-sm"
        />
      ) : null
    }
    return null
  }
  const name = (row: BreakdownRow) =>
    row.label ?? (row.value === "" ? labels.direct : row.value)
  const plain = (row: BreakdownRow) =>
    typeof row.label === "string"
      ? row.label
      : row.value === ""
        ? labels.direct
        : row.value

  const select = (row: BreakdownRow) => {
    onSelect?.(current.dimension, row.value)
    setOpen(false)
  }

  const rowCells = (row: BreakdownRow) => {
    const share = total > 0 ? row.count / total : 0
    return (
      <>
        <td className="max-w-0 py-0 pr-2">
          <ShareBar share={share} />
          <button
            type="button"
            disabled={!onSelect}
            aria-label={fillLabel(labels.filter, { value: plain(row) })}
            aria-pressed={isActive(row.value) || undefined}
            onClick={() => select(row)}
            className={cn(
              "relative flex h-8 w-full min-w-0 items-center gap-2 rounded-md px-2 text-left text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 enabled:hover:underline",
              isActive(row.value) && "font-medium"
            )}
          >
            {lead(row)}
            <span className="truncate">{name(row)}</span>
          </button>
        </td>
        {current.secondaryLabel && (
          <td className="w-16 py-0 text-right text-sm text-muted-foreground tabular-nums">
            {row.secondary !== undefined ? number.format(row.secondary) : ""}
          </td>
        )}
        <td className="w-16 py-0 text-right text-sm font-medium tabular-nums">
          {number.format(row.count)}
        </td>
        <td className="w-14 py-0 pl-2 text-right text-xs text-muted-foreground tabular-nums">
          {percent.format(share)}
        </td>
      </>
    )
  }

  const head = (
    <thead className="sr-only">
      <tr>
        <th scope="col">{current.label}</th>
        {current.secondaryLabel && (
          <th scope="col">{current.secondaryLabel}</th>
        )}
        <th scope="col">{current.countLabel ?? labels.visitors}</th>
        <th scope="col">{labels.share}</th>
      </tr>
    </thead>
  )

  return (
    <Card
      data-slot="breakdown-table"
      className={cn("gap-3 px-4 py-4", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        {title && <h3 className="mr-auto text-sm font-medium">{title}</h3>}
        {tabs.length > 1 && (
          <UnderlineTabs
            value={current.dimension}
            onValueChange={(v: string) => {
              setTabState(v)
              onTabChange?.(v)
            }}
          >
            <UnderlineTabsList>
              {tabs.map((t) => (
                <UnderlineTabsTrigger key={t.dimension} value={t.dimension}>
                  {t.label}
                </UnderlineTabsTrigger>
              ))}
            </UnderlineTabsList>
          </UnderlineTabs>
        )}
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{current.label}</span>
        <span className="flex gap-4">
          {current.secondaryLabel && <span>{current.secondaryLabel}</span>}
          <span>{current.countLabel ?? labels.visitors}</span>
        </span>
      </div>
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      ) : (
        <table className="w-full table-fixed border-separate border-spacing-y-0.5">
          <caption className="sr-only">{current.label}</caption>
          {head}
          <tbody>
            {rows.slice(0, limit).map((row) => (
              <tr key={row.value} className="relative">
                {rowCells(row)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {rows.length > limit && (
        <Button
          variant="ghost"
          size="sm"
          className="self-center"
          onClick={() => setOpen(true)}
        >
          <Maximize2Icon />
          {labels.details}
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          {open && (
            <BreakdownDetails
              key={current.dimension}
              tab={current}
              rows={rows}
              pageSize={pageSize}
              labels={labels}
              locale={locale}
              cells={rowCells}
              plain={plain}
            />
          )}
        </DialogContent>
      </Dialog>
    </Card>
  )
}

/** The body of the details dialog: search, sortable columns and pages. */
function BreakdownDetails({
  tab,
  rows,
  pageSize,
  labels,
  locale,
  cells,
  plain,
}: {
  tab: BreakdownTab
  rows: BreakdownRow[]
  pageSize: number
  labels: BreakdownTableLabels
  locale: string
  cells: (row: BreakdownRow) => React.ReactNode
  plain: (row: BreakdownRow) => string
}) {
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState<{ key: SortKey; desc: boolean }>({
    key: "count",
    desc: true,
  })
  const [page, setPage] = React.useState(0)
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const q = query.trim().toLowerCase()
  const filtered = rows.filter(
    (r) =>
      !q ||
      r.value.toLowerCase().includes(q) ||
      plain(r).toLowerCase().includes(q)
  )
  const collator = new Intl.Collator(locale ?? "en-US")
  const sorted = [...filtered].sort((a, b) => {
    const d =
      sort.key === "label"
        ? collator.compare(plain(a), plain(b))
        : sort.key === "secondary"
          ? (a.secondary ?? 0) - (b.secondary ?? 0)
          : a.count - b.count
    return sort.desc ? -d : d
  })
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const at = Math.min(page, pages - 1)
  const shown = sorted.slice(at * pageSize, (at + 1) * pageSize)
  const header = (key: SortKey, text: string, align: "left" | "right") => {
    const on = sort.key === key
    return (
      <th
        scope="col"
        aria-sort={on ? (sort.desc ? "descending" : "ascending") : "none"}
        className={cn(
          "pb-1 text-xs font-normal text-muted-foreground",
          align === "right" ? "text-right" : "text-left"
        )}
      >
        <button
          type="button"
          onClick={() => {
            setSort({ key, desc: on ? !sort.desc : key !== "label" })
            setPage(0)
          }}
          className="inline-flex items-center gap-1 rounded px-1 outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {text}
          {on &&
            (sort.desc ? (
              <ArrowDownIcon className="size-3" />
            ) : (
              <ArrowUpIcon className="size-3" />
            ))}
        </button>
      </th>
    )
  }
  return (
    <>
      <DialogHeader>
        <DialogTitle>{tab.label}</DialogTitle>
        <DialogDescription>
          {fillLabel(labels.detailsDescription, {
            count: number.format(rows.length),
          })}
        </DialogDescription>
      </DialogHeader>
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          aria-label={labels.search}
          placeholder={labels.search}
          className="pl-8"
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(0)
          }}
        />
      </div>
      <div className="max-h-[55vh] min-h-48 overflow-y-auto">
        {shown.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {labels.noResults}
          </p>
        ) : (
          <table className="w-full table-fixed border-separate border-spacing-y-0.5">
            <caption className="sr-only">{tab.label}</caption>
            <thead>
              <tr>
                {header("label", tab.label, "left")}
                {tab.secondaryLabel &&
                  header("secondary", tab.secondaryLabel, "right")}
                {header("count", tab.countLabel ?? labels.visitors, "right")}
                <th
                  scope="col"
                  className="w-14 pb-1 text-right text-xs font-normal text-muted-foreground"
                >
                  {labels.share}
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((row) => (
                <tr key={row.value} className="relative">
                  {cells(row)}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span aria-live="polite">
          {sorted.length > 0 &&
            fillLabel(labels.range, {
              from: number.format(at * pageSize + 1),
              to: number.format(Math.min(sorted.length, (at + 1) * pageSize)),
              total: number.format(sorted.length),
            })}
        </span>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.previous}
            disabled={at === 0}
            onClick={() => setPage(at - 1)}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.next}
            disabled={at >= pages - 1}
            onClick={() => setPage(at + 1)}
          >
            <ChevronRightIcon />
          </Button>
        </div>
      </div>
    </>
  )
}
