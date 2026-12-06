"use client"

import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  SearchIcon,
  TagIcon,
  Trash2Icon,
  UploadIcon,
  UsersIcon,
} from "lucide-react"
import * as React from "react"
import { toast } from "sonner"

import type { Action } from "@/components/opngw/action-form"
import { ConfirmDialog } from "@/components/opngw/confirm-dialog"
import { EmptyState } from "@/components/opngw/empty-state"
import {
  fmt,
  formatCount,
  formatNewsletterDate,
  type NewsletterList,
  SUBSCRIBER_STATUS_LABELS,
  SUBSCRIBER_STATUS_TONES,
  SUBSCRIBER_STATUSES,
  type Subscriber,
  type SubscriberStatus,
} from "@/components/opngw/newsletter-shared"
import { StatusBadge } from "@/components/opngw/status-badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/** The filters of the subscriber list. */
export interface SubscriberFilters {
  query: string
  /** A status or "" for all. */
  status: SubscriberStatus | ""
  /** A list id or "" for all. */
  list: string
  /** A tag or "" for all. */
  tag: string
}

/** What an import maps a CSV column to: a target or a custom field (`field:<key>`). */
export type SubscriberImportTarget =
  "ignore" | "email" | "name" | "tags" | `field:${string}`

/** A finished column mapping: the CSV header of each column and its target. */
export interface SubscriberImportMapping {
  columns: { header: string; target: SubscriberImportTarget }[]
}

/** The URL parameters of the filters in URL mode. */
export interface SubscriberListParamNames {
  query: string
  status: string
  list: string
  tag: string
}

export const SUBSCRIBER_LIST_PARAM_NAMES: SubscriberListParamNames = {
  query: "q",
  status: "status",
  list: "list",
  tag: "tag",
}

/** The texts of the subscriber list. */
export interface SubscriberListLabels {
  filters: string
  search: string
  status: string
  allStatuses: string
  list: string
  allLists: string
  tag: string
  allTags: string
  statuses: Record<SubscriberStatus, string>
  email: string
  name: string
  lists: string
  tags: string
  subscribed: string
  details: string
  /** Row checkbox: `{email}`. */
  selectRow: string
  selectPage: string
  /** `{count}`. */
  selected: string
  clearSelection: string
  addTag: string
  chooseTag: string
  moveToList: string
  chooseList: string
  apply: string
  delete: string
  deleteTitle: string
  /** `{count}`. */
  deleteDescription: string
  done: string
  consent: string
  source: string
  ip: string
  signedUpAt: string
  confirmedAt: string
  consentText: string
  lastActivity: string
  fields: string
  notConfirmed: string
  import: string
  export: string
  importTitle: string
  importDescription: string
  file: string
  fileHint: string
  mapping: string
  mappingDescription: string
  column: string
  sample: string
  target: string
  targets: { ignore: string; email: string; name: string; tags: string }
  importList: string
  importConsent: string
  needsEmail: string
  back: string
  next: string
  startImport: string
  importing: string
  /** `{count}` rows. */
  importDone: string
  cancel: string
  emptyTitle: string
  emptyDescription: string
  noResultsTitle: string
  noResultsDescription: string
  /** `{from}`, `{to}`, `{total}`. */
  range: string
  pages: string
  previous: string
  next_page: string
  loading: string
}

export const SUBSCRIBER_LIST_LABELS: SubscriberListLabels = {
  filters: "Filters",
  search: "Search email or name",
  status: "Status",
  allStatuses: "All statuses",
  list: "List",
  allLists: "All lists",
  tag: "Tag",
  allTags: "All tags",
  statuses: SUBSCRIBER_STATUS_LABELS,
  email: "Email",
  name: "Name",
  lists: "Lists",
  tags: "Tags",
  subscribed: "Subscribed",
  details: "Consent details",
  selectRow: "Select {email}",
  selectPage: "Select all on this page",
  selected: "{count} selected",
  clearSelection: "Clear selection",
  addTag: "Add tag",
  chooseTag: "Choose a tag",
  moveToList: "Move to list",
  chooseList: "Choose a list",
  apply: "Apply",
  delete: "Delete",
  deleteTitle: "Delete subscribers?",
  deleteDescription:
    "{count} subscribers and their consent records are deleted. This cannot be undone.",
  done: "Done",
  consent: "Consent",
  source: "Source",
  ip: "IP address",
  signedUpAt: "Signed up",
  confirmedAt: "Confirmed",
  consentText: "Consent text",
  lastActivity: "Last activity",
  fields: "Fields",
  notConfirmed: "Not confirmed",
  import: "Import CSV",
  export: "Export",
  importTitle: "Import subscribers",
  importDescription:
    "Upload a CSV file with a header row. You map its columns in the next step.",
  file: "CSV file",
  fileHint: "UTF-8, comma or semicolon separated, first row with headers.",
  mapping: "Map columns",
  mappingDescription:
    "Choose what each column holds. The email column is required.",
  column: "Column",
  sample: "Example",
  target: "Import as",
  targets: { ignore: "Ignore", email: "Email", name: "Name", tags: "Tags" },
  importList: "Add to list",
  importConsent:
    "These people agreed to receive emails from us, and I can prove their consent.",
  needsEmail: "Map one column to Email.",
  back: "Back",
  next: "Next",
  startImport: "Import",
  importing: "Importing…",
  importDone: "Import started for {count} rows.",
  cancel: "Cancel",
  emptyTitle: "No subscribers yet",
  emptyDescription: "Share a signup form or import a CSV file to get started.",
  noResultsTitle: "No matching subscribers",
  noResultsDescription: "Change the search or the filters.",
  range: "{from}–{to} of {total}",
  pages: "Pages",
  previous: "Previous page",
  next_page: "Next page",
  loading: "Loading subscribers",
}

const EMPTY: SubscriberFilters = { query: "", status: "", list: "", tag: "" }

/** Splits CSV text into rows; handles quotes, `""` escapes and `,` or `;` separators. */
export function parseCsv(text: string, limit = Infinity): string[][] {
  const firstLine = text.slice(0, text.indexOf("\n") >>> 0)
  const sep =
    (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0)
      ? ";"
      : ","
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let quoted = false
  for (let i = 0; i < text.length && rows.length < limit; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === sep) {
      row.push(cell)
      cell = ""
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++
      row.push(cell)
      cell = ""
      if (row.some((v) => v.trim())) rows.push(row)
      row = []
    } else cell += c
  }
  if ((cell || row.length) && rows.length < limit) {
    row.push(cell)
    if (row.some((v) => v.trim())) rows.push(row)
  }
  return rows.map((r) => r.map((v) => v.trim()))
}

function guessTarget(
  header: string,
  fields: { key: string; label: string }[]
): SubscriberImportTarget {
  const h = header.toLowerCase().replace(/[^a-z]/g, "")
  if (/^(email|emailaddress|mail|e?mail)$/.test(h)) return "email"
  if (/^(name|fullname|firstname|vorname)$/.test(h)) return "name"
  if (/^(tags?|labels?)$/.test(h)) return "tags"
  const field = fields.find(
    (f) =>
      f.key.toLowerCase().replace(/[^a-z]/g, "") === h ||
      f.label.toLowerCase().replace(/[^a-z]/g, "") === h
  )
  return field ? `field:${field.key}` : "ignore"
}

/** Calls a Server Action with `ids` and extra fields; throws its error. */
async function callAction(
  action: Action,
  ids: string[],
  extra: Record<string, string> = {}
) {
  const data = new FormData()
  for (const id of ids) data.append("ids", id)
  for (const [k, v] of Object.entries(extra)) data.set(k, v)
  const result = await action({}, data)
  if (result.error) throw new Error(result.error)
}

export interface SubscriberListProps {
  /** The subscribers (one page of them with server-side paging). */
  subscribers: Subscriber[]
  /** The lists, for names, the list filter, moving and the import. */
  lists: NewsletterList[]
  /** The tags of the filter and the add-tag action; defaults to those of `subscribers`. */
  tags?: string[]
  /** Custom fields an import column can map to. */
  fields?: { key: string; label: string }[]
  /** The filters (controlled), e.g. from the URL. */
  filters?: SubscriberFilters
  /** Called with the new filters; the page resets to 1. */
  onFiltersChange?: (filters: SubscriberFilters) => void
  /** 1-based. */
  page?: number
  pageSize?: number
  /** Total for server-side paging; defaults to the filtered count. */
  total?: number
  onPageChange?: (page: number) => void
  /** URL mode: the filters become a GET form to this path (`""` = the current page). */
  filterHref?: string
  /** URL mode: the form component, e.g. Next.js `Form`. */
  formAs?: React.ElementType
  /** URL mode: query parameters the filter form keeps. */
  params?: Record<string, string | undefined>
  /** URL mode: the filters' parameter names; see `SUBSCRIBER_LIST_PARAM_NAMES`. */
  paramNames?: Partial<SubscriberListParamNames>
  /** URL paging: a page's URL with `{page}` in it. */
  pageHref?: string
  /** The link component of the URL mode, e.g. Next.js `Link`. */
  linkAs?: React.ElementType
  /** A link for the export button (e.g. a CSV route keeping the filters). */
  exportHref?: string
  /** Server-first bulk tag: receives `ids` (one entry per id) and `tag`. */
  tagAction?: Action
  /** Server-first bulk move: receives `ids` and `list`. */
  moveAction?: Action
  /** Server-first bulk delete (after a confirmation): receives `ids`. */
  deleteAction?: Action
  /** Server-first import: receives `file`, `mapping` (JSON of `SubscriberImportMapping`) and `list`. */
  importAction?: Action
  /** Client bulk tag; may be async (a thrown error is shown). */
  onTag?: (ids: string[], tag: string) => void | Promise<void>
  onMove?: (ids: string[], list: string) => void | Promise<void>
  onDelete?: (ids: string[]) => void | Promise<void>
  /** Client import: the file, the mapping and the list id. */
  onImport?: (
    file: File,
    mapping: SubscriberImportMapping,
    list: string
  ) => void | Promise<void>
  /** BCP 47 locale of dates and numbers. */
  locale?: string
  /** IANA time zone of the dates. */
  timeZone?: string
  /** Shows placeholder rows. */
  loading?: boolean
  /** Texts; see `SUBSCRIBER_LIST_LABELS`. */
  labels?: Partial<SubscriberListLabels>
  className?: string
}

/**
 * The subscribers of a newsletter: search; status, list and tag filters; selection with bulk
 * actions (add tag, move to list, delete behind a confirmation); a CSV import with a
 * column-mapping step and consent confirmation; an export link; and each subscriber's consent
 * record (source, IP, signup and confirmation time, consent text) in an expandable row. Cards on
 * narrow widths, a table-like grid on wide ones.
 *
 * Server-first (URL mode): `filterHref` turns the filters into a GET form
 * (`?q=&status=&list=&tag=`, names in `paramNames`, `params` kept as hidden fields), `pageHref`
 * with `{page}` makes previous/next links, and the bulk actions and the import take Server
 * Actions (`tagAction`, `moveAction`, `deleteAction`, `importAction`). Client mode: `filters`,
 * `onFiltersChange`, `onPageChange` and the `on*` callbacks; without them it filters and pages
 * the given subscribers itself.
 */
export function SubscriberList({
  subscribers,
  lists,
  tags: tagsProp,
  fields = [],
  filters: filtersProp,
  onFiltersChange,
  page: pageProp,
  pageSize = 20,
  total: totalProp,
  onPageChange,
  filterHref,
  formAs: FormAs = "form",
  params,
  paramNames,
  pageHref,
  linkAs: LinkAs = "a",
  exportHref,
  tagAction,
  moveAction,
  deleteAction,
  importAction,
  onTag,
  onMove,
  onDelete,
  onImport,
  locale = "en-US",
  timeZone = "UTC",
  loading = false,
  labels: custom,
  className,
}: SubscriberListProps) {
  const labels = { ...SUBSCRIBER_LIST_LABELS, ...custom }
  const names = { ...SUBSCRIBER_LIST_PARAM_NAMES, ...paramNames }
  const urlFilters = filterHref !== undefined
  const baseId = React.useId()
  const [filtersState, setFiltersState] = React.useState(EMPTY)
  const filters = filtersProp ?? filtersState
  const [pageState, setPageState] = React.useState(1)
  const page = pageProp ?? pageState
  const [selected, setSelected] = React.useState<string[]>([])
  const [open, setOpen] = React.useState<string | null>(null)
  const [bulkTag, setBulkTag] = React.useState("")
  const [bulkList, setBulkList] = React.useState("")
  const [pending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)
  const [importOpen, setImportOpen] = React.useState(false)

  const setFilters = (next: SubscriberFilters) => {
    setFiltersState(next)
    onFiltersChange?.(next)
    setPage(1)
    setSelected([])
  }
  const setPage = (next: number) => {
    setPageState(next)
    onPageChange?.(next)
  }
  const tags =
    tagsProp ?? [...new Set(subscribers.flatMap((s) => s.tags))].sort()
  const listName = (id: string) => lists.find((l) => l.id === id)?.name ?? id

  // Filter and page locally only when nobody else does.
  const serverSide = urlFilters || onFiltersChange !== undefined
  const filtered = serverSide
    ? subscribers
    : subscribers.filter((s) => {
        const q = filters.query.trim().toLowerCase()
        return (
          (!q ||
            s.email.toLowerCase().includes(q) ||
            s.name?.toLowerCase().includes(q)) &&
          (!filters.status || s.status === filters.status) &&
          (!filters.list || s.lists.includes(filters.list)) &&
          (!filters.tag || s.tags.includes(filters.tag))
        )
      })
  const serverPaging =
    pageHref !== undefined ||
    onPageChange !== undefined ||
    totalProp !== undefined
  const total = totalProp ?? filtered.length
  const rows = serverPaging
    ? filtered
    : filtered.slice((page - 1) * pageSize, page * pageSize)
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(total, from + rows.length - 1)

  const pageIds = rows.map((s) => s.id)
  const allOnPage =
    pageIds.length > 0 && pageIds.every((id) => selected.includes(id))
  const someOnPage = pageIds.some((id) => selected.includes(id))

  const tagRun =
    onTag ??
    (tagAction &&
      ((ids: string[], tag: string) => callAction(tagAction, ids, { tag })))
  const moveRun =
    onMove ??
    (moveAction &&
      ((ids: string[], list: string) => callAction(moveAction, ids, { list })))
  const deleteRun =
    onDelete ??
    (deleteAction && ((ids: string[]) => callAction(deleteAction, ids)))

  const bulk = (run: () => void | Promise<void>) =>
    startTransition(async () => {
      setError(null)
      try {
        await run()
        toast.success(labels.done)
        setSelected([])
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
      }
    })

  const change =
    (key: keyof SubscriberFilters) =>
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
      setFilters({ ...filters, [key]: e.target.value } as SubscriberFilters)
    }
  const control = (key: keyof SubscriberFilters) =>
    urlFilters
      ? { name: names[key], defaultValue: filters[key], onChange: change(key) }
      : { value: filters[key], onChange: change(key) }
  const Filters = urlFilters ? FormAs : "div"

  const pageLink = (n: number) => pageHref?.replace("{page}", String(n))
  const hasPrev = page > 1
  const hasNext = to < total
  const pagerButton = (
    direction: "previous" | "next",
    enabled: boolean,
    target: number
  ) => {
    const Icon = direction === "previous" ? ChevronLeftIcon : ChevronRightIcon
    const label = direction === "previous" ? labels.previous : labels.next_page
    if (pageHref !== undefined && enabled)
      return (
        <Button
          variant="outline"
          size="icon-sm"
          nativeButton={false}
          render={<LinkAs href={pageLink(target)} aria-label={label} />}
        >
          <Icon />
        </Button>
      )
    return (
      <Button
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

  const filtering = Boolean(
    filters.query || filters.status || filters.list || filters.tag
  )
  const canImport = Boolean(importAction || onImport)

  return (
    <div
      data-slot="subscriber-list"
      className={cn("@container/subs flex min-w-0 flex-col gap-3", className)}
    >
      <Filters
        key={urlFilters ? JSON.stringify(filters) : undefined}
        {...(urlFilters
          ? { role: "search", action: filterHref, method: "get" }
          : { role: "group" })}
        aria-label={labels.filters}
        className="flex flex-col gap-2 @3xl/subs:flex-row @3xl/subs:items-center"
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
        <div className="grid grid-cols-3 gap-2 @3xl/subs:flex">
          <NativeSelect aria-label={labels.status} {...control("status")}>
            <NativeSelectOption value="">
              {labels.allStatuses}
            </NativeSelectOption>
            {SUBSCRIBER_STATUSES.map((s) => (
              <NativeSelectOption key={s} value={s}>
                {labels.statuses[s]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <NativeSelect aria-label={labels.list} {...control("list")}>
            <NativeSelectOption value="">{labels.allLists}</NativeSelectOption>
            {lists.map((l) => (
              <NativeSelectOption key={l.id} value={l.id}>
                {l.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <NativeSelect aria-label={labels.tag} {...control("tag")}>
            <NativeSelectOption value="">{labels.allTags}</NativeSelectOption>
            {tags.map((t) => (
              <NativeSelectOption key={t} value={t}>
                {t}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        {urlFilters && (
          <button type="submit" className="sr-only">
            {labels.search}
          </button>
        )}
        <div className="flex gap-2">
          {canImport && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setImportOpen(true)}
            >
              <UploadIcon data-icon="inline-start" />
              {labels.import}
            </Button>
          )}
          {exportHref && (
            <Button
              variant="outline"
              nativeButton={false}
              render={<a href={exportHref} download />}
            >
              <DownloadIcon data-icon="inline-start" />
              {labels.export}
            </Button>
          )}
        </div>
      </Filters>

      {selected.length > 0 && (
        <div
          role="toolbar"
          aria-label={fmt(labels.selected, { count: selected.length })}
          className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/50 p-2"
        >
          <span className="px-1 text-sm font-medium" aria-live="polite">
            {fmt(labels.selected, {
              count: formatCount(selected.length, locale),
            })}
          </span>
          <Button variant="ghost" size="sm" onClick={() => setSelected([])}>
            {labels.clearSelection}
          </Button>
          <span className="flex-1" />
          {tagRun && (
            <div className="flex items-center gap-1">
              <NativeSelect
                size="sm"
                aria-label={labels.addTag}
                value={bulkTag}
                onChange={(e) => setBulkTag(e.target.value)}
              >
                <NativeSelectOption value="">
                  {labels.chooseTag}
                </NativeSelectOption>
                {tags.map((t) => (
                  <NativeSelectOption key={t} value={t}>
                    {t}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              <Button
                variant="outline"
                size="sm"
                disabled={!bulkTag || pending}
                onClick={() => bulk(() => tagRun(selected, bulkTag))}
              >
                <TagIcon data-icon="inline-start" />
                {labels.addTag}
              </Button>
            </div>
          )}
          {moveRun && (
            <div className="flex items-center gap-1">
              <NativeSelect
                size="sm"
                aria-label={labels.moveToList}
                value={bulkList}
                onChange={(e) => setBulkList(e.target.value)}
              >
                <NativeSelectOption value="">
                  {labels.chooseList}
                </NativeSelectOption>
                {lists.map((l) => (
                  <NativeSelectOption key={l.id} value={l.id}>
                    {l.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              <Button
                variant="outline"
                size="sm"
                disabled={!bulkList || pending}
                onClick={() => bulk(() => moveRun(selected, bulkList))}
              >
                {labels.moveToList}
              </Button>
            </div>
          )}
          {deleteRun && (
            <ConfirmDialog
              tone="danger"
              title={labels.deleteTitle}
              description={fmt(labels.deleteDescription, {
                count: formatCount(selected.length, locale),
              })}
              confirmLabel={labels.delete}
              onConfirm={async () => {
                await deleteRun(selected)
                toast.success(labels.done)
                setSelected([])
              }}
              trigger={
                <Button variant="outline" size="sm" disabled={pending}>
                  <Trash2Icon data-icon="inline-start" />
                  {labels.delete}
                </Button>
              }
            />
          )}
          {pending && <Spinner aria-hidden />}
        </div>
      )}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <div
          role="status"
          aria-busy
          aria-label={labels.loading}
          className="divide-y overflow-hidden rounded-xl border"
        >
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3">
              <div className="size-4 rounded bg-muted" />
              <div className="h-3 flex-1 animate-pulse rounded bg-muted motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          variant={filtering ? "no-results" : "default"}
          icon={filtering ? undefined : UsersIcon}
          title={filtering ? labels.noResultsTitle : labels.emptyTitle}
          description={
            filtering ? labels.noResultsDescription : labels.emptyDescription
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <div
            aria-hidden
            className="hidden items-center gap-3 border-b bg-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground @3xl/subs:grid @3xl/subs:grid-cols-[1.25rem_minmax(0,2fr)_8rem_minmax(0,1.4fr)_9rem_2rem]"
          >
            <span />
            <span>{labels.email}</span>
            <span>{labels.status}</span>
            <span>
              {labels.lists} · {labels.tags}
            </span>
            <span>{labels.subscribed}</span>
            <span />
          </div>
          <div className="flex items-center gap-2 border-b px-3 py-2 @3xl/subs:hidden">
            <Checkbox
              aria-label={labels.selectPage}
              checked={allOnPage}
              indeterminate={someOnPage && !allOnPage}
              onCheckedChange={(v) =>
                setSelected(
                  v
                    ? [...new Set([...selected, ...pageIds])]
                    : selected.filter((id) => !pageIds.includes(id))
                )
              }
            />
            <span className="text-xs text-muted-foreground">
              {labels.selectPage}
            </span>
          </div>
          <ul className="divide-y">
            {rows.map((s) => {
              const isOpen = open === s.id
              const detailsId = `${baseId}-details-${s.id}`
              return (
                <li key={s.id} className="flex flex-col">
                  <div className="grid grid-cols-[1.25rem_minmax(0,1fr)_2rem] items-start gap-x-3 gap-y-1.5 px-3 py-2.5 @3xl/subs:grid-cols-[1.25rem_minmax(0,2fr)_8rem_minmax(0,1.4fr)_9rem_2rem] @3xl/subs:items-center">
                    <span className="pt-0.5 @3xl/subs:pt-0">
                      <Checkbox
                        aria-label={fmt(labels.selectRow, { email: s.email })}
                        checked={selected.includes(s.id)}
                        onCheckedChange={(v) =>
                          setSelected(
                            v
                              ? [...selected, s.id]
                              : selected.filter((id) => id !== s.id)
                          )
                        }
                      />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">
                        {s.email}
                      </div>
                      {s.name && (
                        <div className="truncate text-xs text-muted-foreground">
                          {s.name}
                        </div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-expanded={isOpen}
                      aria-controls={detailsId}
                      aria-label={`${labels.details}: ${s.email}`}
                      onClick={() => setOpen(isOpen ? null : s.id)}
                      className="col-start-3 row-start-1 @3xl/subs:col-start-6"
                    >
                      <ChevronDownIcon
                        className={cn(
                          "transition-transform",
                          isOpen && "rotate-180"
                        )}
                      />
                    </Button>
                    <div className="col-span-2 col-start-2 @3xl/subs:col-span-1 @3xl/subs:col-start-3 @3xl/subs:row-start-1">
                      <StatusBadge tone={SUBSCRIBER_STATUS_TONES[s.status]}>
                        {labels.statuses[s.status]}
                      </StatusBadge>
                    </div>
                    <div className="col-span-2 col-start-2 flex min-w-0 flex-wrap gap-1 @3xl/subs:col-span-1 @3xl/subs:col-start-4 @3xl/subs:row-start-1">
                      {s.lists.map((l) => (
                        <Badge
                          key={l}
                          variant="secondary"
                          className="font-normal"
                        >
                          {listName(l)}
                        </Badge>
                      ))}
                      {s.tags.map((t) => (
                        <Badge
                          key={t}
                          variant="outline"
                          className="font-normal"
                        >
                          <TagIcon aria-hidden />
                          {t}
                        </Badge>
                      ))}
                    </div>
                    <div className="col-span-2 col-start-2 text-xs text-muted-foreground @3xl/subs:col-span-1 @3xl/subs:col-start-5 @3xl/subs:row-start-1">
                      <span className="@3xl/subs:sr-only">
                        {labels.subscribed}:{" "}
                      </span>
                      {formatNewsletterDate(
                        s.consent.at,
                        locale,
                        timeZone,
                        false
                      )}
                    </div>
                  </div>
                  {isOpen && (
                    <div
                      id={detailsId}
                      className="border-t bg-muted/30 px-3 py-3 @3xl/subs:pl-11"
                    >
                      <h4 className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        {labels.consent}
                      </h4>
                      <dl className="grid gap-x-6 gap-y-2 text-sm @xl/subs:grid-cols-2">
                        {(
                          [
                            [labels.source, s.consent.source],
                            [labels.ip, s.consent.ip ?? "–"],
                            [
                              labels.signedUpAt,
                              formatNewsletterDate(
                                s.consent.at,
                                locale,
                                timeZone
                              ),
                            ],
                            [
                              labels.confirmedAt,
                              s.consent.confirmedAt
                                ? formatNewsletterDate(
                                    s.consent.confirmedAt,
                                    locale,
                                    timeZone
                                  )
                                : labels.notConfirmed,
                            ],
                            [
                              labels.lastActivity,
                              formatNewsletterDate(
                                s.lastActivityAt,
                                locale,
                                timeZone
                              ),
                            ],
                            [
                              labels.fields,
                              Object.entries(s.fields ?? {})
                                .map(([k, v]) => `${k}: ${v}`)
                                .join(", ") || "–",
                            ],
                          ] as const
                        ).map(([term, value]) => (
                          <div key={term} className="flex flex-col">
                            <dt className="text-xs text-muted-foreground">
                              {term}
                            </dt>
                            <dd className="break-words">{value}</dd>
                          </div>
                        ))}
                        {s.consent.text && (
                          <div className="flex flex-col @xl/subs:col-span-2">
                            <dt className="text-xs text-muted-foreground">
                              {labels.consentText}
                            </dt>
                            <dd className="text-muted-foreground italic">
                              “{s.consent.text}”
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {rows.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden items-center gap-2 @3xl/subs:flex">
            <Checkbox
              aria-label={labels.selectPage}
              checked={allOnPage}
              indeterminate={someOnPage && !allOnPage}
              onCheckedChange={(v) =>
                setSelected(
                  v
                    ? [...new Set([...selected, ...pageIds])]
                    : selected.filter((id) => !pageIds.includes(id))
                )
              }
            />
            <span className="text-xs text-muted-foreground">
              {labels.selectPage}
            </span>
          </div>
          <span className="flex-1" />
          <nav aria-label={labels.pages} className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground tabular-nums">
              {fmt(labels.range, {
                from: formatCount(from, locale),
                to: formatCount(to, locale),
                total: formatCount(total, locale),
              })}
            </span>
            {pagerButton("previous", hasPrev, page - 1)}
            {pagerButton("next", hasNext, page + 1)}
          </nav>
        </div>
      )}

      {canImport && (
        <ImportDialog
          open={importOpen}
          onOpenChange={setImportOpen}
          lists={lists}
          fields={fields}
          labels={labels}
          locale={locale}
          run={async (file, mapping, list) => {
            if (onImport) return onImport(file, mapping, list)
            if (!importAction) return
            const data = new FormData()
            data.set("file", file)
            data.set("mapping", JSON.stringify(mapping))
            data.set("list", list)
            const result = await importAction({}, data)
            if (result.error) throw new Error(result.error)
          }}
        />
      )}
    </div>
  )
}

/** The two-step CSV import: file, then column mapping, list and consent. */
function ImportDialog({
  open,
  onOpenChange,
  lists,
  fields,
  labels,
  locale,
  run,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  lists: NewsletterList[]
  fields: { key: string; label: string }[]
  labels: SubscriberListLabels
  locale: string
  run: (
    file: File,
    mapping: SubscriberImportMapping,
    list: string
  ) => void | Promise<void>
}) {
  const baseId = React.useId()
  const [file, setFile] = React.useState<File | null>(null)
  const [rows, setRows] = React.useState<string[][]>([])
  const [rowCount, setRowCount] = React.useState(0)
  const [targets, setTargets] = React.useState<SubscriberImportTarget[]>([])
  const [list, setList] = React.useState(lists[0]?.id ?? "")
  const [consent, setConsent] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [pending, startTransition] = React.useTransition()
  const step = rows.length ? "map" : "file"

  const reset = () => {
    setFile(null)
    setRows([])
    setTargets([])
    setConsent(false)
    setError(null)
  }
  const choose = async (f: File | undefined) => {
    setError(null)
    if (!f) return
    const text = await f.text()
    const all = parseCsv(text)
    if (all.length < 1) {
      setError(labels.fileHint)
      return
    }
    setFile(f)
    setRowCount(Math.max(0, all.length - 1))
    setRows(all.slice(0, 4))
    setTargets(all[0].map((h) => guessTarget(h, fields)))
  }
  const header = rows[0] ?? []
  const hasEmail = targets.includes("email")
  const submit = () =>
    startTransition(async () => {
      if (!file) return
      setError(null)
      try {
        await run(
          file,
          {
            columns: header.map((h, i) => ({
              header: h,
              target: targets[i] ?? "ignore",
            })),
          },
          list
        )
        toast.success(
          fmt(labels.importDone, { count: formatCount(rowCount, locale) })
        )
        reset()
        onOpenChange(false)
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
      }
    })

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        if (!next) reset()
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {step === "file" ? labels.importTitle : labels.mapping}
          </DialogTitle>
          <DialogDescription>
            {step === "file"
              ? labels.importDescription
              : labels.mappingDescription}
          </DialogDescription>
        </DialogHeader>
        {step === "file" ? (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${baseId}-file`}>{labels.file}</Label>
            <Input
              id={`${baseId}-file`}
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => void choose(e.target.files?.[0])}
            />
            <p className="text-xs text-muted-foreground">{labels.fileHint}</p>
          </div>
        ) : (
          <div className="flex min-w-0 flex-col gap-4">
            <div className="max-h-72 overflow-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">
                      {labels.column}
                    </th>
                    <th className="px-3 py-2 text-left font-medium">
                      {labels.sample}
                    </th>
                    <th className="px-3 py-2 text-left font-medium">
                      {labels.target}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {header.map((h, i) => (
                    <tr key={i}>
                      <th
                        scope="row"
                        className="px-3 py-2 text-left font-medium"
                      >
                        {h || `#${i + 1}`}
                      </th>
                      <td className="max-w-40 truncate px-3 py-2 text-muted-foreground">
                        {rows
                          .slice(1)
                          .map((r) => r[i])
                          .filter(Boolean)
                          .join(", ")}
                      </td>
                      <td className="px-3 py-2">
                        <NativeSelect
                          size="sm"
                          aria-label={`${labels.target}: ${h}`}
                          value={targets[i] ?? "ignore"}
                          onChange={(e) =>
                            setTargets(
                              targets.map((t, j) =>
                                j === i
                                  ? (e.target.value as SubscriberImportTarget)
                                  : t
                              )
                            )
                          }
                        >
                          <NativeSelectOption value="ignore">
                            {labels.targets.ignore}
                          </NativeSelectOption>
                          <NativeSelectOption value="email">
                            {labels.targets.email}
                          </NativeSelectOption>
                          <NativeSelectOption value="name">
                            {labels.targets.name}
                          </NativeSelectOption>
                          <NativeSelectOption value="tags">
                            {labels.targets.tags}
                          </NativeSelectOption>
                          {fields.map((f) => (
                            <NativeSelectOption
                              key={f.key}
                              value={`field:${f.key}`}
                            >
                              {f.label}
                            </NativeSelectOption>
                          ))}
                        </NativeSelect>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!hasEmail && (
              <p role="alert" className="text-sm text-destructive">
                {labels.needsEmail}
              </p>
            )}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${baseId}-list`}>{labels.importList}</Label>
              <NativeSelect
                id={`${baseId}-list`}
                value={list}
                onChange={(e) => setList(e.target.value)}
              >
                {lists.map((l) => (
                  <NativeSelectOption key={l.id} value={l.id}>
                    {l.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            <label className="flex items-start gap-2 text-sm">
              <Checkbox
                checked={consent}
                onCheckedChange={(v) => setConsent(v === true)}
                className="mt-0.5"
              />
              {labels.importConsent}
            </label>
          </div>
        )}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <DialogFooter>
          {step === "map" ? (
            <>
              <Button variant="outline" disabled={pending} onClick={reset}>
                {labels.back}
              </Button>
              <Button
                disabled={!hasEmail || !consent || !list || pending}
                onClick={submit}
              >
                {pending && <Spinner data-icon="inline-start" />}
                {pending ? labels.importing : labels.startImport}
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              {labels.cancel}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
