"use client"

import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  SearchIcon,
} from "lucide-react"
import * as React from "react"

import {
  formatDate,
  formatMoney,
  formatNumber,
  type MoneyFormat,
  pluralLabel,
} from "@/components/opngw/commerce-format"
import type { Address } from "@/components/opngw/order-list"
import { StatusBadge, type Tone } from "@/components/opngw/status-badge"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

export type ConsentState =
  "subscribed" | "unsubscribed" | "pending" | "not_asked"

/** A shop customer; money in cents. */
export interface ShopCustomer {
  id: string
  name: string
  email: string
  phone?: string
  createdAt: string
  ordersCount: number
  /** Lifetime spend in cents. */
  totalSpent: number
  lastOrderAt?: string
  /** e.g. "Portland, US". */
  location?: string
  marketing: { email: ConsentState; sms: ConsentState; updatedAt?: string }
  /** Segment ids the customer is in. */
  segments: string[]
  tags: string[]
  addresses: (Address & { id: string; default?: boolean })[]
  note?: string
  /** Tax exempt, e.g. wholesale. */
  taxExempt?: boolean
}

/** A saved customer segment. */
export interface CustomerSegment {
  id: string
  label: string
}

export const CONSENT_LABELS: Record<ConsentState, string> = {
  subscribed: "Subscribed",
  unsubscribed: "Unsubscribed",
  pending: "Pending confirmation",
  not_asked: "Not subscribed",
}

const CONSENT_TONE: Record<ConsentState, Tone> = {
  subscribed: "success",
  unsubscribed: "neutral",
  pending: "warning",
  not_asked: "neutral",
}

/** A marketing consent state as a chip. */
export function ConsentBadge({
  state,
  labels = CONSENT_LABELS,
}: {
  state: ConsentState
  labels?: Record<ConsentState, string>
}) {
  return <StatusBadge tone={CONSENT_TONE[state]}>{labels[state]}</StatusBadge>
}

type SortKey = "name" | "orders" | "spent" | "last"

/** The texts of the customer list. */
export interface CustomerListLabels {
  all: string
  search: string
  customer: string
  location: string
  orders: string
  spent: string
  lastOrder: string
  marketing: string
  segments: string
  selectAll: string
  selectCustomer: string
  /** `{count}` selected. */
  selected: string
  addTag: string
  exportCsv: string
  /** When the search or segment matches nobody. */
  empty: string
  /** When the shop has no customers at all. */
  noCustomers?: string
  previous: string
  next: string
  /** `{from}`–`{to}` of `{total}`. */
  range: string
  /** `{count}` customers · `{amount}` spent. */
  summary: string
  /** `summary` when the count is singular. */
  summaryOne?: string
  sortBy: string
  /** The sort select on narrow widths. */
  sort: string
  consent: Record<ConsentState, string>
}

export const CUSTOMER_LIST_LABELS: CustomerListLabels = {
  all: "All customers",
  search: "Search customers",
  customer: "Customer",
  location: "Location",
  orders: "Orders",
  spent: "Amount spent",
  lastOrder: "Last order",
  marketing: "E-mail marketing",
  segments: "Segments",
  selectAll: "Select all customers on this page",
  selectCustomer: "Select {name}",
  selected: "{count} selected",
  addTag: "Add tag",
  exportCsv: "Export",
  empty: "No customers match.",
  noCustomers: "No customers yet. They appear here after their first order.",
  previous: "Previous page",
  next: "Next page",
  range: "{from}–{to} of {total}",
  summary: "{count} customers · {amount} spent",
  summaryOne: "{count} customer · {amount} spent",
  sortBy: "Sort by {column}",
  sort: "Sort",
  consent: CONSENT_LABELS,
}

/**
 * The customers of a shop: segment tabs, search over name, e-mail and tags, sortable columns
 * (orders, amount spent, last order), marketing consent, location and segments, selection with
 * tag and export actions, pages, and a summary of the shown customers' spend. `hrefFor` links
 * a row; `onOpen` handles a click instead.
 */
export function CustomerList({
  customers,
  segments = [],
  hrefFor,
  onOpen,
  selectedId,
  onBulkAction,
  pageSize = 10,
  linkAs: LinkAs = "a",
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: MoneyFormat & {
  customers: ShopCustomer[]
  /** Tabs above the table; a customer belongs to the segments in `segments`. */
  segments?: CustomerSegment[]
  /** A link per customer row (the name becomes a link). */
  hrefFor?: (c: ShopCustomer) => string
  /** Called when a row is opened (e.g. to show a detail sheet). */
  onOpen?: (c: ShopCustomer) => void
  /** The highlighted row. */
  selectedId?: string
  /** Enables row selection with "Add tag" and "Export CSV" for the selected ids. */
  onBulkAction?: (action: "tag" | "export", ids: string[]) => void
  /** Rows per page. */
  pageSize?: number
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  labels?: Partial<CustomerListLabels>
  className?: string
}) {
  const labels = { ...CUSTOMER_LIST_LABELS, ...custom }
  const [segment, setSegment] = React.useState("")
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState<{ key: SortKey; desc: boolean }>({
    key: "spent",
    desc: true,
  })
  const [page, setPage] = React.useState(1)
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const money = { locale, currency }
  const q = query.trim().toLowerCase()
  const filtered = customers
    .filter(
      (c) =>
        (!segment || c.segments.includes(segment)) &&
        (!q ||
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.tags.some((t) => t.toLowerCase().includes(q)))
    )
    .sort((a, b) => {
      const v =
        sort.key === "name"
          ? a.name.localeCompare(b.name, locale ?? "en-US")
          : sort.key === "orders"
            ? a.ordersCount - b.ordersCount
            : sort.key === "spent"
              ? a.totalSpent - b.totalSpent
              : (a.lastOrderAt ?? "").localeCompare(b.lastOrderAt ?? "")
      return sort.desc ? -v : v
    })
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pages)
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize)
  const total = filtered.reduce((s, c) => s + c.totalSpent, 0)

  const head = (key: SortKey, label: string, right = false) => (
    <th
      className={cn("px-3 py-2 font-medium", right && "text-right")}
      aria-sort={
        sort.key === key ? (sort.desc ? "descending" : "ascending") : "none"
      }
    >
      <button
        type="button"
        className="inline-flex items-center gap-1 hover:text-foreground"
        aria-label={labels.sortBy.replace("{column}", label)}
        onClick={() =>
          setSort({ key, desc: sort.key === key ? !sort.desc : true })
        }
      >
        {label}
        {sort.key === key &&
          (sort.desc ? (
            <ArrowDownIcon className="size-3" />
          ) : (
            <ArrowUpIcon className="size-3" />
          ))}
      </button>
    </th>
  )

  return (
    <Card
      data-slot="customer-list"
      className={cn("@container gap-0 py-0", className)}
    >
      <div className="flex gap-2 p-2 shadow-[inset_0_-1px_0_var(--color-border)] @xl:items-end @xl:py-0">
        {segments.length > 0 && (
          <NativeSelect
            size="sm"
            aria-label={labels.segments}
            value={segment}
            onChange={(event) => {
              setSegment(event.currentTarget.value)
              setPage(1)
            }}
            className="w-36 shrink-0 @xl:hidden"
          >
            {[{ id: "", label: labels.all }, ...segments].map((s) => (
              <NativeSelectOption key={s.id} value={s.id}>
                {s.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        )}
        <UnderlineTabs
          value={segment}
          onValueChange={(value) => {
            setSegment(value)
            setPage(1)
          }}
          className="hidden min-w-0 @xl:flex"
        >
          <UnderlineTabsList aria-label={labels.segments}>
            {[{ id: "", label: labels.all }, ...segments].map((s) => (
              <UnderlineTabsTrigger key={s.id} value={s.id}>
                {s.label}
              </UnderlineTabsTrigger>
            ))}
          </UnderlineTabsList>
        </UnderlineTabs>
        <InputGroup className="h-7 min-w-0 flex-1 @xl:my-1 @xl:ml-auto @xl:w-60 @xl:flex-none">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label={labels.search}
            placeholder={labels.search}
            value={query}
            onChange={(e) => {
              setQuery(e.currentTarget.value)
              setPage(1)
            }}
          />
        </InputGroup>
      </div>
      <div className="flex items-center gap-2 border-b px-3 py-1.5">
        <p className="min-w-0 flex-1 text-xs text-muted-foreground tabular-nums">
          {pluralLabel(
            filtered.length,
            labels.summary,
            labels.summaryOne,
            locale
          )
            .replace("{count}", formatNumber(filtered.length, locale))
            .replace("{amount}", formatMoney(total, money))}
        </p>
        <NativeSelect
          size="sm"
          aria-label={labels.sort}
          value={sort.key}
          onChange={(event) =>
            setSort({
              key: event.currentTarget.value as SortKey,
              desc: event.currentTarget.value !== "name",
            })
          }
          className="w-36 shrink-0 @2xl:hidden"
        >
          {(
            [
              ["spent", labels.spent],
              ["orders", labels.orders],
              ["last", labels.lastOrder],
              ["name", labels.customer],
            ] as const
          ).map(([key, label]) => (
            <NativeSelectOption key={key} value={key}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      {selected.size > 0 && onBulkAction && (
        <div className="flex items-center gap-2 border-b bg-muted/50 px-3 py-2">
          <Badge variant="secondary">
            {labels.selected.replace("{count}", String(selected.size))}
          </Badge>
          {(["tag", "export"] as const).map((a) => (
            <Button
              key={a}
              size="sm"
              variant="outline"
              onClick={() => {
                onBulkAction(a, [...selected])
                setSelected(new Set())
              }}
            >
              {a === "tag" ? labels.addTag : labels.exportCsv}
            </Button>
          ))}
        </div>
      )}
      <ul
        aria-label={labels.customer}
        className="divide-y text-sm @2xl:hidden"
        data-slot="customer-list-cards"
      >
        {rows.length === 0 && (
          <li className="p-10 text-center text-muted-foreground">
            {customers.length === 0 && labels.noCustomers
              ? labels.noCustomers
              : labels.empty}
          </li>
        )}
        {rows.map((c) => {
          const name = <span className="font-medium">{c.name}</span>
          const href = hrefFor?.(c)
          return (
            <li
              key={c.id}
              data-state={c.id === selectedId ? "open" : undefined}
              className="flex items-start gap-3 px-3 py-2.5 data-[state=open]:bg-muted"
            >
              {onBulkAction && (
                <Checkbox
                  className="mt-1.5"
                  aria-label={labels.selectCustomer.replace("{name}", c.name)}
                  checked={selected.has(c.id)}
                  onCheckedChange={(on) => {
                    const next = new Set(selected)
                    if (on) next.add(c.id)
                    else next.delete(c.id)
                    setSelected(next)
                  }}
                />
              )}
              <UserAvatar name={c.name} email={c.email} className="size-8" />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex items-baseline gap-2">
                  <span className="min-w-0 truncate" title={c.name}>
                    {href ? (
                      <LinkAs href={href} className="hover:underline">
                        {name}
                      </LinkAs>
                    ) : onOpen ? (
                      <button
                        type="button"
                        className="hover:underline"
                        onClick={() => onOpen(c)}
                      >
                        {name}
                      </button>
                    ) : (
                      name
                    )}
                  </span>
                  <span className="ml-auto font-medium whitespace-nowrap tabular-nums">
                    {formatMoney(c.totalSpent, money)}
                  </span>
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {c.email}
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                  <span className="tabular-nums">
                    {labels.orders} {formatNumber(c.ordersCount, locale)}
                  </span>
                  {c.lastOrderAt && (
                    <span className="whitespace-nowrap">
                      {labels.lastOrder} {formatDate(c.lastOrderAt, locale)}
                    </span>
                  )}
                  <ConsentBadge
                    state={c.marketing.email}
                    labels={labels.consent}
                  />
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <div className="relative hidden overflow-x-auto @2xl:block">
        <table className="w-full min-w-[44rem] text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr className="border-b">
              {onBulkAction && (
                <th className="w-10 px-3 py-2">
                  <Checkbox
                    aria-label={labels.selectAll}
                    checked={
                      rows.length > 0 && rows.every((c) => selected.has(c.id))
                    }
                    onCheckedChange={(c) =>
                      setSelected(
                        c ? new Set(rows.map((r) => r.id)) : new Set()
                      )
                    }
                  />
                </th>
              )}
              {head("name", labels.customer)}
              <th className="hidden px-3 py-2 font-medium @3xl:table-cell">
                {labels.location}
              </th>
              {head("orders", labels.orders, true)}
              {head("spent", labels.spent, true)}
              {head("last", labels.lastOrder)}
              <th className="px-3 py-2 font-medium">{labels.marketing}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="p-10 text-center text-muted-foreground"
                >
                  {customers.length === 0 && labels.noCustomers
                    ? labels.noCustomers
                    : labels.empty}
                </td>
              </tr>
            )}
            {rows.map((c) => {
              const name = <span className="font-medium">{c.name}</span>
              const href = hrefFor?.(c)
              return (
                <tr
                  key={c.id}
                  data-state={c.id === selectedId ? "open" : undefined}
                  className="border-b last:border-0 hover:bg-muted/40 data-[state=open]:bg-muted"
                >
                  {onBulkAction && (
                    <td className="px-3 py-2">
                      <Checkbox
                        aria-label={labels.selectCustomer.replace(
                          "{name}",
                          c.name
                        )}
                        checked={selected.has(c.id)}
                        onCheckedChange={(on) => {
                          const next = new Set(selected)
                          if (on) next.add(c.id)
                          else next.delete(c.id)
                          setSelected(next)
                        }}
                      />
                    </td>
                  )}
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <UserAvatar
                        name={c.name}
                        email={c.email}
                        className="size-7"
                      />
                      <div className="min-w-0">
                        {href ? (
                          <LinkAs href={href} className="hover:underline">
                            {name}
                          </LinkAs>
                        ) : onOpen ? (
                          <button
                            type="button"
                            className="hover:underline"
                            onClick={() => onOpen(c)}
                          >
                            {name}
                          </button>
                        ) : (
                          name
                        )}
                        <p className="truncate text-xs text-muted-foreground">
                          {c.email}
                        </p>
                      </div>
                      {c.tags.slice(0, 1).map((t) => (
                        <Badge key={t} variant="outline">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="hidden px-3 py-2 text-muted-foreground @3xl:table-cell">
                    {c.location}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatNumber(c.ordersCount, locale)}
                  </td>
                  <td className="px-3 py-2 text-right font-medium tabular-nums">
                    {formatMoney(c.totalSpent, money)}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                    {c.lastOrderAt ? formatDate(c.lastOrderAt, locale) : "—"}
                  </td>
                  <td className="px-3 py-2">
                    <ConsentBadge
                      state={c.marketing.email}
                      labels={labels.consent}
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <nav className="flex items-center justify-end gap-2 border-t px-3 py-2 text-sm text-muted-foreground">
          <span className="tabular-nums">
            {labels.range
              .replace("{from}", String((current - 1) * pageSize + 1))
              .replace(
                "{to}",
                String(Math.min(current * pageSize, filtered.length))
              )
              .replace("{total}", String(filtered.length))}
          </span>
          <Button
            size="icon-sm"
            variant="outline"
            disabled={current <= 1}
            onClick={() => setPage(current - 1)}
          >
            <ChevronLeftIcon />
            <span className="sr-only">{labels.previous}</span>
          </Button>
          <Button
            size="icon-sm"
            variant="outline"
            disabled={current >= pages}
            onClick={() => setPage(current + 1)}
          >
            <ChevronRightIcon />
            <span className="sr-only">{labels.next}</span>
          </Button>
        </nav>
      )}
    </Card>
  )
}
