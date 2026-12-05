"use client"

import { DownloadIcon, SendIcon, WalletIcon } from "lucide-react"
import * as React from "react"

import {
  type BusinessDocument,
  documentAmounts,
  type DocumentStatus,
  formatDate,
  formatMoney,
  paymentState,
} from "@/components/opngw/business-document"
import { DatePicker } from "@/components/opngw/date-picker"
import { StatusBadge, type Tone } from "@/components/opngw/status-badge"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export type DocumentListTab = "draft" | "open" | "overdue" | "paid" | "all"
export type DocumentBulkAction = "send" | "mark-paid" | "download"

/** The texts of the document list. `{count}`, `{page}` and `{pages}` are filled in. */
export interface BusinessDocumentListLabels {
  tabs: Record<DocumentListTab, string>
  statuses: Record<DocumentStatus, string>
  caption: string
  number: string
  customer: string
  date: string
  due: string
  net: string
  gross: string
  status: string
  payment: string
  paidOf: string
  sum: string
  selectAll: string
  select: string
  allCustomers: string
  customerFilter: string
  from: string
  to: string
  clearFilters: string
  selected: string
  send: string
  markPaid: string
  download: string
  empty: string
  previous: string
  next: string
  pageOf: string
}

export const BUSINESS_DOCUMENT_LIST_LABELS: BusinessDocumentListLabels = {
  tabs: {
    draft: "Draft",
    open: "Open",
    overdue: "Overdue",
    paid: "Paid",
    all: "All",
  },
  statuses: {
    draft: "Draft",
    sent: "Open",
    accepted: "Accepted",
    declined: "Declined",
    invoiced: "Invoiced",
    "partially-paid": "Partially paid",
    paid: "Paid",
    overdue: "Overdue",
    cancelled: "Cancelled",
  },
  caption: "Invoices",
  number: "Number",
  customer: "Customer",
  date: "Date",
  due: "Due",
  net: "Net",
  gross: "Gross",
  status: "Status",
  payment: "Payment",
  paidOf: "{paid} of {gross} paid",
  sum: "Sum ({count})",
  selectAll: "Select all on this page",
  select: "Select {number}",
  allCustomers: "All customers",
  customerFilter: "Customer",
  from: "From",
  to: "To",
  clearFilters: "Clear filters",
  selected: "{count} selected",
  send: "Send",
  markPaid: "Mark paid",
  download: "Download ZIP",
  empty: "No documents in this view.",
  previous: "Previous page",
  next: "Next page",
  pageOf: "Page {page} of {pages}",
}

const TONES: Record<DocumentStatus, Tone> = {
  draft: "neutral",
  sent: "info",
  accepted: "success",
  declined: "danger",
  invoiced: "info",
  "partially-paid": "warning",
  paid: "success",
  overdue: "danger",
  cancelled: "neutral",
}

function inTab(status: DocumentStatus, tab: DocumentListTab) {
  if (tab === "all") return true
  if (tab === "draft") return status === "draft"
  if (tab === "paid") return status === "paid"
  if (tab === "overdue") return status === "overdue"
  return (
    status === "sent" || status === "partially-paid" || status === "overdue"
  )
}

export interface BusinessDocumentListProps {
  documents: BusinessDocument[]
  /** `YYYY-MM-DD`: what counts as overdue. */
  today?: string
  /** The tab; leave undefined for an uncontrolled list (e.g. sync it with a URL parameter). */
  tab?: DocumentListTab
  defaultTab?: DocumentListTab
  onTabChange?: (tab: DocumentListTab) => void
  /** The page (1-based); leave undefined for an uncontrolled pager. */
  page?: number
  onPageChange?: (page: number) => void
  pageSize?: number
  /** Opens a document; the number renders as a button. */
  onOpen?: (document: BusinessDocument) => void
  /** Send, mark paid, or download the PDFs as a ZIP — the app does the work. */
  onBulkAction?: (
    action: DocumentBulkAction,
    documents: BusinessDocument[]
  ) => void | Promise<void>
  locale?: string
  currency?: string
  labels?: Partial<BusinessDocumentListLabels>
  className?: string
}

/**
 * A sevDesk-style invoice list: tabs Draft, Open, Overdue, Paid and All with counts; filters by
 * customer and period; columns number, customer, date, due date, net, gross, status and payment
 * progress; a sums row; row selection with bulk actions (send, mark paid, download ZIP) handed to
 * `onBulkAction`; and a pager. Status follows the payments (`paymentState`), so partly paid and
 * overdue invoices show as such.
 */
export function BusinessDocumentList({
  documents,
  today,
  tab: tabProp,
  defaultTab = "open",
  onTabChange,
  page: pageProp,
  onPageChange,
  pageSize = 20,
  onOpen,
  onBulkAction,
  locale = "en-US",
  currency = "EUR",
  labels: custom,
  className,
}: BusinessDocumentListProps) {
  const labels: BusinessDocumentListLabels = {
    ...BUSINESS_DOCUMENT_LIST_LABELS,
    ...custom,
  }
  const [innerTab, setInnerTab] = React.useState(defaultTab)
  const tab = tabProp ?? innerTab
  const [innerPage, setInnerPage] = React.useState(1)
  const [customer, setCustomer] = React.useState("")
  const [from, setFrom] = React.useState<string | null>(null)
  const [to, setTo] = React.useState<string | null>(null)
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set())
  const [busy, setBusy] = React.useState<DocumentBulkAction>()
  const id = React.useId()
  const money = (cents: number) => formatMoney(cents, locale, currency)

  const rows = documents.map((doc) => {
    const amounts = documentAmounts(doc)
    const state = paymentState(doc, today)
    return { doc, amounts, state }
  })
  const filtered = rows.filter(
    (r) =>
      (!customer ||
        (r.doc.recipient.id ?? r.doc.recipient.name) === customer) &&
      (!from || r.doc.date >= from) &&
      (!to || r.doc.date <= to)
  )
  const counts = Object.fromEntries(
    (["draft", "open", "overdue", "paid", "all"] as const).map((t) => [
      t,
      filtered.filter((r) => inTab(r.state.status, t)).length,
    ])
  ) as Record<DocumentListTab, number>
  const visible = filtered.filter((r) => inTab(r.state.status, tab))
  const pages = Math.max(1, Math.ceil(visible.length / pageSize))
  const page = Math.min(pages, Math.max(1, pageProp ?? innerPage))
  const shown = visible.slice((page - 1) * pageSize, page * pageSize)
  const customers = [
    ...new Map(
      documents.map((d) => [
        d.recipient.id ?? d.recipient.name,
        d.recipient.name,
      ])
    ),
  ]
  const chosen = visible.filter((r) => selected.has(r.doc.number))
  const allShown =
    shown.length > 0 && shown.every((r) => selected.has(r.doc.number))
  const sum = (pick: (r: (typeof rows)[number]) => number) =>
    visible.reduce((s, r) => s + pick(r), 0)

  function changeTab(next: DocumentListTab) {
    if (tabProp === undefined) setInnerTab(next)
    onTabChange?.(next)
    changePage(1)
  }

  function changePage(next: number) {
    if (pageProp === undefined) setInnerPage(next)
    onPageChange?.(next)
  }

  function toggle(number: string, on: boolean) {
    const next = new Set(selected)
    if (on) next.add(number)
    else next.delete(number)
    setSelected(next)
  }

  async function bulk(action: DocumentBulkAction) {
    setBusy(action)
    try {
      await onBulkAction?.(
        action,
        chosen.map((r) => r.doc)
      )
      setSelected(new Set())
    } finally {
      setBusy(undefined)
    }
  }

  const tabs = ["draft", "open", "overdue", "paid", "all"] as const

  return (
    <UnderlineTabs
      value={tab}
      onValueChange={changeTab}
      className={cn("@container flex min-w-0 flex-col gap-3", className)}
    >
      <UnderlineTabsList aria-label={labels.caption}>
        {tabs.map((t) => (
          <UnderlineTabsTrigger key={t} value={t}>
            {labels.tabs[t]}
            <span
              className={cn(
                "rounded-full bg-muted px-1.5 text-xs tabular-nums",
                t === "overdue" &&
                  counts.overdue > 0 &&
                  "bg-destructive/15 text-destructive"
              )}
            >
              {counts[t]}
            </span>
          </UnderlineTabsTrigger>
        ))}
      </UnderlineTabsList>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`${id}-customer`}
            className="text-xs text-muted-foreground"
          >
            {labels.customerFilter}
          </label>
          <NativeSelect
            id={`${id}-customer`}
            size="sm"
            value={customer}
            onChange={(event) => {
              setCustomer(event.target.value)
              changePage(1)
            }}
          >
            <NativeSelectOption value="">
              {labels.allCustomers}
            </NativeSelectOption>
            {customers.map(([key, name]) => (
              <NativeSelectOption key={key} value={key}>
                {name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="flex w-40 flex-col gap-1">
          <span className="text-xs text-muted-foreground" aria-hidden>
            {labels.from}
          </span>
          <DatePicker
            label={labels.from}
            locale={locale}
            value={from}
            onValueChange={setFrom}
          />
        </div>
        <div className="flex w-40 flex-col gap-1">
          <span className="text-xs text-muted-foreground" aria-hidden>
            {labels.to}
          </span>
          <DatePicker
            label={labels.to}
            locale={locale}
            value={to}
            onValueChange={setTo}
          />
        </div>
        {(customer || from || to) && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setCustomer("")
              setFrom(null)
              setTo(null)
            }}
          >
            {labels.clearFilters}
          </Button>
        )}
        {onBulkAction && chosen.length > 0 && (
          <div
            role="toolbar"
            aria-label={labels.selected.replace(
              "{count}",
              String(chosen.length)
            )}
            className="ml-auto flex flex-wrap items-center gap-2 rounded-lg border bg-muted/40 px-2 py-1"
          >
            <span className="px-1 text-sm">
              {labels.selected.replace("{count}", String(chosen.length))}
            </span>
            {(
              [
                ["send", labels.send, SendIcon],
                ["mark-paid", labels.markPaid, WalletIcon],
                ["download", labels.download, DownloadIcon],
              ] as const
            ).map(([action, label, Icon]) => (
              <Button
                key={action}
                type="button"
                size="sm"
                variant="outline"
                disabled={!!busy}
                onClick={() => void bulk(action)}
              >
                {busy === action ? <Spinner /> : <Icon />} {label}
              </Button>
            ))}
          </div>
        )}
      </div>

      <UnderlineTabsContent
        value={tab}
        className="relative flex-none overflow-x-auto rounded-lg border"
      >
        {/* Below @2xl each row is a card: number and total, customer and status, dates. */}
        <table className="w-full text-sm @max-2xl:block @2xl:min-w-[56rem] [&_td]:whitespace-nowrap">
          <caption className="sr-only">
            {labels.caption}: {labels.tabs[tab]}
          </caption>
          <thead className="bg-muted/50 text-xs text-muted-foreground @max-2xl:hidden">
            <tr className="border-b">
              <th scope="col" className="w-10 px-3 py-2">
                {onBulkAction && (
                  <Checkbox
                    aria-label={labels.selectAll}
                    checked={allShown}
                    onCheckedChange={(on) => {
                      const next = new Set(selected)
                      for (const r of shown) {
                        if (on) next.add(r.doc.number)
                        else next.delete(r.doc.number)
                      }
                      setSelected(next)
                    }}
                  />
                )}
              </th>
              <th scope="col" className="px-3 py-2 text-left font-medium">
                {labels.number}
              </th>
              <th scope="col" className="px-3 py-2 text-left font-medium">
                {labels.customer}
              </th>
              <th scope="col" className="px-3 py-2 text-left font-medium">
                {labels.date}
              </th>
              <th scope="col" className="px-3 py-2 text-left font-medium">
                {labels.due}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {labels.net}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {labels.gross}
              </th>
              <th scope="col" className="px-3 py-2 text-left font-medium">
                {labels.status}
              </th>
              <th scope="col" className="w-36 px-3 py-2 text-left font-medium">
                {labels.payment}
              </th>
            </tr>
          </thead>
          <tbody className="@max-2xl:block">
            {shown.length === 0 && (
              <tr className="@max-2xl:block">
                <td
                  colSpan={9}
                  className="px-3 py-10 text-center text-muted-foreground @max-2xl:block"
                >
                  {labels.empty}
                </td>
              </tr>
            )}
            {shown.map(({ doc, amounts, state }) => (
              <tr
                key={doc.number}
                className={cn(
                  "border-b last:border-b-0 hover:bg-muted/30",
                  "@max-2xl:grid @max-2xl:grid-cols-[auto_minmax(0,1fr)_auto] @max-2xl:gap-x-3 @max-2xl:gap-y-1 @max-2xl:px-3 @max-2xl:py-2.5 @max-2xl:*:block @max-2xl:*:p-0",
                  selected.has(doc.number) && "bg-muted/40"
                )}
              >
                <td className="px-3 py-2 @max-2xl:row-span-2">
                  {onBulkAction && (
                    <Checkbox
                      aria-label={labels.select.replace("{number}", doc.number)}
                      checked={selected.has(doc.number)}
                      onCheckedChange={(on) => toggle(doc.number, !!on)}
                    />
                  )}
                </td>
                <th
                  scope="row"
                  className="px-3 py-2 text-left font-medium whitespace-nowrap tabular-nums @max-2xl:col-start-2 @max-2xl:row-start-1"
                >
                  {onOpen ? (
                    <button
                      type="button"
                      onClick={() => onOpen(doc)}
                      className="rounded underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {doc.number}
                    </button>
                  ) : (
                    doc.number
                  )}
                </th>
                <td className="max-w-56 truncate px-3 py-2 @max-2xl:col-start-2 @max-2xl:row-start-2 @max-2xl:max-w-none">
                  {doc.recipient.name}
                </td>
                <td
                  data-label={labels.date}
                  className="px-3 py-2 tabular-nums @max-2xl:col-start-2 @max-2xl:row-start-3 @max-2xl:text-xs @max-2xl:before:block @max-2xl:before:text-[11px] @max-2xl:before:text-muted-foreground @max-2xl:before:content-[attr(data-label)]"
                >
                  {formatDate(doc.date, locale)}
                </td>
                <td
                  data-label={labels.due}
                  className={cn(
                    "px-3 py-2 tabular-nums @max-2xl:col-start-3 @max-2xl:row-start-3 @max-2xl:text-right @max-2xl:text-xs @max-2xl:before:block @max-2xl:before:text-[11px] @max-2xl:before:text-muted-foreground @max-2xl:before:content-[attr(data-label)]",
                    state.status === "overdue" && "font-medium text-destructive"
                  )}
                >
                  {formatDate(doc.dueDate, locale)}
                </td>
                <td className="px-3 py-2 text-right tabular-nums @max-2xl:hidden!">
                  {money(amounts.totals.net)}
                </td>
                <td className="px-3 py-2 text-right font-medium tabular-nums @max-2xl:col-start-3 @max-2xl:row-start-1">
                  {money(amounts.totals.gross)}
                </td>
                <td className="px-3 py-2 @max-2xl:col-start-3 @max-2xl:row-start-2 @max-2xl:justify-self-end">
                  <StatusBadge tone={TONES[state.status]}>
                    {labels.statuses[state.status]}
                  </StatusBadge>
                </td>
                <td className="px-3 py-2 @max-2xl:col-span-2 @max-2xl:col-start-2 @max-2xl:row-start-4 @max-2xl:pt-1!">
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(state.progress * 100)}
                    aria-valuetext={labels.paidOf
                      .replace("{paid}", money(state.paid))
                      .replace("{gross}", money(state.due))}
                    title={labels.paidOf
                      .replace("{paid}", money(state.paid))
                      .replace("{gross}", money(state.due))}
                    className="h-1.5 overflow-hidden rounded-full bg-muted"
                  >
                    <div
                      className={cn(
                        "h-full",
                        state.progress >= 1 ? "bg-success" : "bg-warning"
                      )}
                      style={{ width: `${state.progress * 100}%` }}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          {visible.length > 0 && (
            <tfoot className="border-t bg-muted/30 font-medium @max-2xl:block">
              <tr className="@max-2xl:grid @max-2xl:grid-cols-[minmax(0,1fr)_auto] @max-2xl:gap-x-3 @max-2xl:px-3 @max-2xl:py-2 @max-2xl:*:block @max-2xl:*:p-0">
                <td className="@max-2xl:hidden!" />
                <th scope="row" colSpan={4} className="px-3 py-2 text-left">
                  {labels.sum.replace("{count}", String(visible.length))}
                </th>
                <td className="px-3 py-2 text-right tabular-nums @max-2xl:hidden!">
                  {money(sum((r) => r.amounts.totals.net))}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {money(sum((r) => r.amounts.totals.gross))}
                </td>
                <td
                  colSpan={2}
                  className="px-3 py-2 text-xs text-muted-foreground tabular-nums @max-2xl:col-span-2"
                >
                  {labels.paidOf
                    .replace("{paid}", money(sum((r) => r.state.paid)))
                    .replace("{gross}", money(sum((r) => r.state.due)))}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </UnderlineTabsContent>

      {pages > 1 && (
        <nav
          aria-label={labels.caption}
          className="flex items-center justify-end gap-2 text-sm"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => changePage(page - 1)}
          >
            {labels.previous}
          </Button>
          <span className="text-muted-foreground tabular-nums">
            {labels.pageOf
              .replace("{page}", String(page))
              .replace("{pages}", String(pages))}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= pages}
            onClick={() => changePage(page + 1)}
          >
            {labels.next}
          </Button>
        </nav>
      )}
    </UnderlineTabs>
  )
}
