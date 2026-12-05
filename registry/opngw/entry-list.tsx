"use client"

import {
  ArchiveIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  BookmarkIcon,
  CalendarClockIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  Columns3Icon,
  EyeOffIcon,
  LanguagesIcon,
  LayoutGridIcon,
  PlusIcon,
  SearchIcon,
  SendIcon,
  TableIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  CMS_STATUS_LABELS,
  CMS_STATUS_TONE,
  type CmsContentType,
  type CmsEntry,
  type CmsField,
  type CmsLocale,
  type CmsStatus,
  formatDateTime,
} from "@/components/opngw/cms-shared"
import { StatusBadge } from "@/components/opngw/status-badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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

/** The bulk actions of the list. */
export type EntryBulkAction = "publish" | "unpublish" | "archive" | "delete"

/** A saved combination of filters. */
export interface EntryView {
  id: string
  name: string
  status?: CmsStatus | "all"
  query?: string
  /** Only entries of this author id. */
  author?: string
  /** Only entries missing in the current locale (shown from the default locale). */
  untranslated?: boolean
}

/** The texts of the entry list. */
export interface EntryListLabels {
  search: string
  status: string
  allStatuses: string
  locale: string
  views: string
  saveView: string
  viewName: string
  removeView: string
  columns: string
  table: string
  grid: string
  layout: string
  create: string
  title: string
  author: string
  updated: string
  selectAll: string
  select: string
  selected: string
  clear: string
  publish: string
  unpublish: string
  archive: string
  delete: string
  confirmDelete: string
  empty: string
  emptyFiltered: string
  scheduledFor: string
  page: string
  previous: string
  next: string
  results: string
  sortBy: string
  missing: string
  statuses: Record<CmsStatus, string>
}

export const ENTRY_LIST_LABELS: EntryListLabels = {
  search: "Search entries…",
  status: "Status",
  allStatuses: "All statuses",
  locale: "Locale",
  views: "Views",
  saveView: "Save current view…",
  viewName: "Name of the view",
  removeView: "Remove view",
  columns: "Columns",
  table: "Table",
  grid: "Grid",
  layout: "Layout",
  create: "Create entry",
  title: "Title",
  author: "Author",
  updated: "Updated",
  selectAll: "Select all on this page",
  select: "Select {title}",
  selected: "{n} selected",
  clear: "Clear selection",
  publish: "Publish",
  unpublish: "Unpublish",
  archive: "Archive",
  delete: "Delete",
  confirmDelete: "Delete {n} entries? This cannot be undone.",
  empty: "No entries yet.",
  emptyFiltered: "No entries match the filters.",
  scheduledFor: "Scheduled for {date}",
  page: "Page {page} of {pages}",
  previous: "Previous page",
  next: "Next page",
  results: "{n} entries",
  sortBy: "Sort by {column}",
  missing: "Not translated",
  statuses: CMS_STATUS_LABELS,
}

const fmt = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""))

const LISTABLE = new Set([
  "text",
  "number",
  "boolean",
  "select",
  "date",
  "color",
  "relation",
  "slug",
  "media",
])

function cellValue(field: CmsField, value: unknown, locale: string) {
  if (value === undefined || value === null || value === "")
    return <span className="text-muted-foreground">—</span>
  switch (field.type) {
    case "boolean":
      return value ? "✓" : <span className="text-muted-foreground">—</span>
    case "color":
      return (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs">
          <span
            aria-hidden
            className="size-3 rounded-sm border"
            style={{ background: String(value) }}
          />
          {String(value)}
        </span>
      )
    case "number":
      return (
        <span className="tabular-nums">
          {new Intl.NumberFormat(locale ?? "en-US").format(Number(value))}
        </span>
      )
    case "date":
      return formatDateTime(String(value), locale, false)
    case "relation":
    case "media":
      return Array.isArray(value) ? `${value.length} ×` : "1 ×"
    case "slug":
      return <span className="font-mono text-xs">{String(value)}</span>
    default:
      return Array.isArray(value) ? value.join(", ") : String(value)
  }
}

/**
 * The entries of one collection, like the list views of Strapi, Payload or Directus: status
 * (draft, published, changed, scheduled, archived), a locale switcher, search and status filters,
 * saved views, columns taken from the schema, sorting, paging and bulk publish, unpublish,
 * archive and delete. `layout` switches between a table and a grid of cards with covers.
 */
export function EntryList({
  type,
  entries,
  locales,
  locale: localeProp,
  defaultLocale,
  onLocaleChange,
  views: viewsProp,
  defaultViews = [],
  onViewsChange,
  layout: layoutProp,
  defaultLayout = "table",
  onLayoutChange,
  defaultColumns,
  pageSize = 10,
  onOpen,
  onCreate,
  onBulk,
  hrefFor,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  type: CmsContentType
  /** The entries of the type in every locale; the list shows those of the current locale. */
  entries: CmsEntry[]
  locales?: CmsLocale[]
  locale?: string
  defaultLocale?: string
  onLocaleChange?: (locale: string) => void
  views?: EntryView[]
  defaultViews?: EntryView[]
  onViewsChange?: (views: EntryView[]) => void
  layout?: "table" | "grid"
  defaultLayout?: "table" | "grid"
  onLayoutChange?: (layout: "table" | "grid") => void
  /** API keys of the schema fields shown as columns (defaults to the first three listable). */
  defaultColumns?: string[]
  pageSize?: number
  onOpen?: (entry: CmsEntry) => void
  onCreate?: () => void
  onBulk?: (action: EntryBulkAction, ids: string[]) => void
  /** A link for each entry; rows render as links when given. */
  hrefFor?: (entry: CmsEntry) => string
  linkAs?: React.ElementType
  labels?: Partial<EntryListLabels>
  className?: string
}) {
  const labels = { ...ENTRY_LIST_LABELS, ...custom }
  const fallbackLocale =
    locales?.find((l) => l.default)?.code ?? locales?.[0]?.code ?? "en"
  const [ownLocale, setOwnLocale] = React.useState(
    defaultLocale ?? fallbackLocale
  )
  const locale = localeProp ?? ownLocale
  const setLocale = (l: string) => {
    if (localeProp === undefined) setOwnLocale(l)
    onLocaleChange?.(l)
    setPage(0)
    setSelected([])
  }
  const [ownViews, setOwnViews] = React.useState(defaultViews)
  const views = viewsProp ?? ownViews
  const setViews = (next: EntryView[]) => {
    if (viewsProp === undefined) setOwnViews(next)
    onViewsChange?.(next)
  }
  const [ownLayout, setOwnLayout] = React.useState(defaultLayout)
  const layout = layoutProp ?? ownLayout
  const setLayout = (l: "table" | "grid") => {
    if (layoutProp === undefined) setOwnLayout(l)
    onLayoutChange?.(l)
  }
  const listable = type.fields.filter(
    (f) => LISTABLE.has(f.type) && f.name !== type.titleField
  )
  const [columns, setColumns] = React.useState<string[]>(
    defaultColumns ?? listable.slice(0, 3).map((f) => f.name)
  )
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState<CmsStatus | "all">("all")
  const [view, setView] = React.useState<string>("")
  const [sort, setSort] = React.useState<{ key: string; desc: boolean }>({
    key: "updatedAt",
    desc: true,
  })
  const [page, setPage] = React.useState(0)
  const [selected, setSelected] = React.useState<string[]>([])
  const [confirming, setConfirming] = React.useState(false)
  const [naming, setNaming] = React.useState(false)
  const id = React.useId()

  const activeView = views.find((v) => v.id === view)
  const inLocale = entries.filter((e) => e.locale === locale)
  const untranslated = activeView?.untranslated
    ? entries.filter(
        (e) =>
          e.locale === fallbackLocale &&
          !entries.some(
            (o) =>
              o.locale === locale &&
              (o.translations?.[fallbackLocale] === e.id ||
                e.translations?.[locale] === o.id)
          )
      )
    : null
  const q = query.trim().toLowerCase()
  const filtered = (untranslated ?? inLocale).filter(
    (e) =>
      (status === "all" || e.status === status) &&
      (!activeView?.author || e.author.id === activeView.author) &&
      (!q ||
        e.title.toLowerCase().includes(q) ||
        (e.slug ?? "").toLowerCase().includes(q))
  )
  const sortValue = (e: CmsEntry): string | number => {
    if (sort.key === "title") return e.title.toLowerCase()
    if (sort.key === "status") return e.status
    if (sort.key === "updatedAt") return e.updatedAt
    if (sort.key === "author") return e.author.name
    const v = e.data[sort.key]
    return typeof v === "number" ? v : String(v ?? "").toLowerCase()
  }
  const sorted = filtered.slice().sort((a, b) => {
    const va = sortValue(a)
    const vb = sortValue(b)
    const c = va < vb ? -1 : va > vb ? 1 : 0
    return sort.desc ? -c : c
  })
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const current = Math.min(page, pages - 1)
  const rows = sorted.slice(current * pageSize, current * pageSize + pageSize)
  const pageIds = rows.map((r) => r.id)
  const allOnPage =
    pageIds.length > 0 && pageIds.every((i) => selected.includes(i))
  const toggle = (entryId: string, on: boolean) =>
    setSelected((s) => (on ? [...s, entryId] : s.filter((x) => x !== entryId)))
  const bulk = (action: EntryBulkAction) => {
    onBulk?.(action, selected)
    setSelected([])
    setConfirming(false)
  }
  const applyView = (v: EntryView | undefined) => {
    setView(v?.id ?? "")
    setStatus(v?.status ?? "all")
    setQuery(v?.query ?? "")
    setPage(0)
  }
  const shownColumns = listable.filter((f) => columns.includes(f.name))

  const sortHeader = (key: string, label: string) => (
    <button
      type="button"
      onClick={() =>
        setSort((s) => ({ key, desc: s.key === key ? !s.desc : false }))
      }
      aria-label={fmt(labels.sortBy, { column: label })}
      className="inline-flex items-center gap-1 rounded outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      {label}
      {sort.key === key ? (
        sort.desc ? (
          <ArrowDownIcon className="size-3" />
        ) : (
          <ArrowUpIcon className="size-3" />
        )
      ) : null}
    </button>
  )
  const ariaSort = (key: string) =>
    sort.key === key ? (sort.desc ? "descending" : "ascending") : undefined

  const titleOf = (entry: CmsEntry) => {
    const inner = (
      <span className="font-medium group-hover/title:underline">
        {entry.title}
      </span>
    )
    if (hrefFor)
      return (
        <LinkAs
          href={hrefFor(entry)}
          className="group/title rounded outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {inner}
        </LinkAs>
      )
    if (onOpen)
      return (
        <button
          type="button"
          onClick={() => onOpen(entry)}
          className="group/title rounded text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {inner}
        </button>
      )
    return inner
  }
  const statusOf = (entry: CmsEntry) => (
    <span className="flex flex-col items-start gap-0.5">
      {untranslated ? (
        <StatusBadge tone="neutral">{labels.missing}</StatusBadge>
      ) : (
        <StatusBadge tone={CMS_STATUS_TONE[entry.status]}>
          {labels.statuses[entry.status]}
        </StatusBadge>
      )}
      {entry.status === "scheduled" && entry.scheduledAt ? (
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <CalendarClockIcon className="size-3" />
          {fmt(labels.scheduledFor, {
            date: formatDateTime(entry.scheduledAt, locale),
          })}
        </span>
      ) : null}
    </span>
  )

  return (
    <div className={cn("@container flex flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-48 flex-1">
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
        <NativeSelect
          aria-label={labels.status}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as CmsStatus | "all")
            setPage(0)
          }}
        >
          <NativeSelectOption value="all">
            {labels.allStatuses}
          </NativeSelectOption>
          {(Object.keys(labels.statuses) as CmsStatus[]).map((s) => (
            <NativeSelectOption key={s} value={s}>
              {labels.statuses[s]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        {locales && locales.length > 1 ? (
          <label className="flex items-center gap-1.5">
            <LanguagesIcon className="size-4 text-muted-foreground" />
            <span className="sr-only">{labels.locale}</span>
            <NativeSelect
              value={locale}
              onChange={(e) => setLocale(e.target.value)}
            >
              {locales.map((l) => (
                <NativeSelectOption key={l.code} value={l.code}>
                  {l.name} ({l.code})
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
        ) : null}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="outline" size="default" />}
          >
            <BookmarkIcon /> {activeView?.name ?? labels.views}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{labels.views}</DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={!view}
                onCheckedChange={() => applyView(undefined)}
              >
                {labels.allStatuses}
              </DropdownMenuCheckboxItem>
              {views.map((v) => (
                <DropdownMenuCheckboxItem
                  key={v.id}
                  checked={view === v.id}
                  onCheckedChange={() => applyView(v)}
                >
                  {v.name}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setNaming(true)}>
              <PlusIcon /> {labels.saveView}
            </DropdownMenuItem>
            {activeView ? (
              <DropdownMenuItem
                variant="destructive"
                onClick={() => {
                  setViews(views.filter((v) => v.id !== activeView.id))
                  applyView(undefined)
                }}
              >
                <XIcon /> {labels.removeView}
              </DropdownMenuItem>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
        {layout === "table" ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={labels.columns}
                />
              }
            >
              <Columns3Icon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-48">
              <DropdownMenuGroup>
                <DropdownMenuLabel>{labels.columns}</DropdownMenuLabel>
                {listable.map((f) => (
                  <DropdownMenuCheckboxItem
                    key={f.id}
                    checked={columns.includes(f.name)}
                    onCheckedChange={(on) =>
                      setColumns((c) =>
                        on ? [...c, f.name] : c.filter((x) => x !== f.name)
                      )
                    }
                  >
                    {f.label}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
        <div
          role="radiogroup"
          aria-label={labels.layout}
          className="inline-flex rounded-md border p-0.5"
        >
          {(
            [
              ["table", labels.table, TableIcon],
              ["grid", labels.grid, LayoutGridIcon],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={layout === value}
              aria-label={label}
              title={label}
              onClick={() => setLayout(value)}
              className="rounded p-1.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-checked:bg-muted aria-checked:text-foreground"
            >
              <Icon className="size-4" />
            </button>
          ))}
        </div>
        {onCreate ? (
          <Button onClick={onCreate}>
            <PlusIcon /> {labels.create}
          </Button>
        ) : null}
      </div>

      {naming ? (
        <form
          className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/50 px-3 py-2"
          onSubmit={(e) => {
            e.preventDefault()
            const name = String(
              new FormData(e.currentTarget).get("name") ?? ""
            ).trim()
            if (!name) return
            const next: EntryView = {
              id: `view-${views.length + 1}-${name.length}`,
              name,
              status,
              query,
            }
            setViews([...views, next])
            setView(next.id)
            setNaming(false)
          }}
        >
          <label htmlFor={`${id}-view`} className="text-sm font-medium">
            {labels.viewName}
          </label>
          <Input
            id={`${id}-view`}
            name="name"
            autoFocus
            required
            className="h-8 max-w-64"
          />
          <Button type="submit" size="sm">
            <BookmarkIcon /> {labels.saveView.replace("…", "")}
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={labels.clear}
            onClick={() => setNaming(false)}
          >
            <XIcon />
          </Button>
        </form>
      ) : null}

      {selected.length > 0 ? (
        <div
          role="toolbar"
          aria-label={fmt(labels.selected, { n: selected.length })}
          className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/50 px-3 py-2 text-sm"
        >
          <span className="font-medium">
            {fmt(labels.selected, { n: selected.length })}
          </span>
          <Button variant="ghost" size="xs" onClick={() => setSelected([])}>
            {labels.clear}
          </Button>
          <span className="flex-1" />
          {confirming ? (
            <>
              <span role="alert" className="text-destructive">
                {fmt(labels.confirmDelete, { n: selected.length })}
              </span>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => bulk("delete")}
              >
                {labels.delete}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setConfirming(false)}
              >
                <XIcon />
              </Button>
            </>
          ) : (
            <>
              <Button size="sm" onClick={() => bulk("publish")}>
                <SendIcon /> {labels.publish}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => bulk("unpublish")}
              >
                <EyeOffIcon /> {labels.unpublish}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => bulk("archive")}
              >
                <ArchiveIcon /> {labels.archive}
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => setConfirming(true)}
              >
                <Trash2Icon /> {labels.delete}
              </Button>
            </>
          )}
        </div>
      ) : null}

      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          {entries.length ? labels.emptyFiltered : labels.empty}
        </p>
      ) : layout === "table" ? (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    aria-label={labels.selectAll}
                    checked={allOnPage}
                    onCheckedChange={(on) =>
                      setSelected((s) =>
                        on
                          ? [...new Set([...s, ...pageIds])]
                          : s.filter((x) => !pageIds.includes(x))
                      )
                    }
                  />
                </TableHead>
                <TableHead aria-sort={ariaSort("title")}>
                  {sortHeader("title", labels.title)}
                </TableHead>
                <TableHead aria-sort={ariaSort("status")}>
                  {sortHeader("status", labels.status)}
                </TableHead>
                {shownColumns.map((f) => (
                  <TableHead key={f.id} aria-sort={ariaSort(f.name)}>
                    {sortHeader(f.name, f.label)}
                  </TableHead>
                ))}
                <TableHead aria-sort={ariaSort("author")}>
                  {sortHeader("author", labels.author)}
                </TableHead>
                <TableHead aria-sort={ariaSort("updatedAt")}>
                  {sortHeader("updatedAt", labels.updated)}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((entry) => (
                <TableRow
                  key={entry.id}
                  data-state={
                    selected.includes(entry.id) ? "selected" : undefined
                  }
                >
                  <TableCell>
                    <Checkbox
                      aria-label={fmt(labels.select, { title: entry.title })}
                      checked={selected.includes(entry.id)}
                      onCheckedChange={(on) => toggle(entry.id, on)}
                    />
                  </TableCell>
                  <TableCell className="max-w-80">
                    <span className="flex items-center gap-3">
                      {entry.cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={entry.cover}
                          alt=""
                          className="size-9 shrink-0 rounded-md border object-cover"
                        />
                      ) : null}
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate">{titleOf(entry)}</span>
                        {entry.slug !== undefined ? (
                          <span className="truncate font-mono text-xs text-muted-foreground">
                            /{entry.slug}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </TableCell>
                  <TableCell>{statusOf(entry)}</TableCell>
                  {shownColumns.map((f) => (
                    <TableCell key={f.id}>
                      {cellValue(f, entry.data[f.name], locale)}
                    </TableCell>
                  ))}
                  <TableCell>
                    <span className="flex items-center gap-2">
                      {entry.author.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={entry.author.avatar}
                          alt=""
                          className="size-6 rounded-full"
                        />
                      ) : null}
                      <span className="truncate">{entry.author.name}</span>
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground tabular-nums">
                    {formatDateTime(entry.updatedAt, locale)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <ul className="grid gap-4 @lg:grid-cols-2 @4xl:grid-cols-3 @5xl:grid-cols-4">
          {rows.map((entry) => (
            <li
              key={entry.id}
              className="group relative flex flex-col overflow-hidden rounded-xl border bg-card has-[[data-checked]]:ring-2 has-[[data-checked]]:ring-primary"
            >
              <div className="relative aspect-video bg-muted">
                {entry.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={entry.cover}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : null}
                <span className="absolute top-2 left-2 rounded-md bg-background/90 p-1 shadow-xs">
                  <Checkbox
                    aria-label={fmt(labels.select, { title: entry.title })}
                    checked={selected.includes(entry.id)}
                    onCheckedChange={(on) => toggle(entry.id, on)}
                  />
                </span>
                <span className="absolute top-2 right-2 rounded-md bg-background/90 shadow-xs">
                  {statusOf(entry)}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-1 p-3">
                <span className="line-clamp-2 text-sm">{titleOf(entry)}</span>
                <span className="mt-auto flex items-center gap-2 pt-2 text-xs text-muted-foreground">
                  {entry.author.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={entry.author.avatar}
                      alt=""
                      className="size-5 rounded-full"
                    />
                  ) : null}
                  <span className="truncate">{entry.author.name}</span>
                  <span aria-hidden>·</span>
                  <span className="tabular-nums">
                    {formatDateTime(entry.updatedAt, locale, false)}
                  </span>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <nav
        aria-label={fmt(labels.page, { page: current + 1, pages })}
        className="flex items-center justify-between gap-2 text-sm text-muted-foreground"
      >
        <span id={`${id}-count`}>
          {fmt(labels.results, { n: sorted.length })}
        </span>
        <span className="flex items-center gap-2">
          <span className="tabular-nums">
            {fmt(labels.page, { page: current + 1, pages })}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.previous}
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.next}
            disabled={current >= pages - 1}
            onClick={() => setPage(current + 1)}
          >
            <ChevronRightIcon />
          </Button>
        </span>
      </nav>
    </div>
  )
}

/**
 * The status of entries after a bulk action (a helper for the `onBulk` handler): publish makes
 * them published (no longer changed or scheduled), unpublish turns them into drafts, archive
 * archives them, delete removes them.
 */
export function applyBulk(
  entries: CmsEntry[],
  action: EntryBulkAction,
  ids: string[],
  now = new Date().toISOString()
): CmsEntry[] {
  if (action === "delete") return entries.filter((e) => !ids.includes(e.id))
  const status: CmsStatus =
    action === "publish"
      ? "published"
      : action === "unpublish"
        ? "draft"
        : "archived"
  return entries.map((e) =>
    ids.includes(e.id)
      ? {
          ...e,
          status,
          updatedAt: now,
          scheduledAt: undefined,
          publishedAt: action === "publish" ? now : e.publishedAt,
        }
      : e
  )
}
