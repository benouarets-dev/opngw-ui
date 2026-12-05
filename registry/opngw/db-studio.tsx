"use client"

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DatabaseIcon,
  EyeIcon,
  HistoryIcon,
  PlusIcon,
  RefreshCwIcon,
  SaveIcon,
  SearchIcon,
  StarIcon,
  TableIcon,
  TerminalIcon,
  Trash2Icon,
  WorkflowIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  type TableColumnInfo,
  TableStructure,
} from "@/components/opngw/data-browser"
import {
  type DbQuery,
  DbFilterBar,
  EMPTY_QUERY,
  filterFromObject,
  filterId,
  filterToObject,
  type PlainFilter,
} from "@/components/opngw/db-filter-bar"
import {
  DbGrid,
  type DbGridLabels,
  formatValue,
  primaryKeyOf,
  rowId,
  schemaRelations,
  type StudioChange,
  type StudioCommitResult,
  type StudioRelation,
  type StudioRow,
  type StudioSchema,
  type StudioTable,
  type StudioValue,
} from "@/components/opngw/db-grid"
import {
  type DbRelationTarget,
  DbRelations,
} from "@/components/opngw/db-relations"
import { DbSchemaDiagram } from "@/components/opngw/db-schema-diagram"
import { EmptyState } from "@/components/opngw/empty-state"
import {
  SqlEditor,
  type SqlEditorLabels,
  type SqlQueryState,
} from "@/components/opngw/sql-editor"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** What the studio asks `onLoadRows` for: one page of a table under a filter and sort. */
export interface StudioRowsRequest {
  table: string
  query: DbQuery
  offset: number
  limit: number
}

/** A page of rows; `total` is the count of all rows matching the filter. */
export interface StudioRowsPage {
  rows: StudioRow[]
  total?: number
}

/** A statement to run from the SQL view. */
export interface StudioSqlRequest {
  sql: string
  /** The write switch was on: commit the statement's changes. */
  write: boolean
  role?: string
}

/** A saved query. */
export interface StudioSavedQuery {
  id: string
  name: string
  sql: string
}

/** One entry of the query history (localStorage). */
export interface StudioHistoryEntry {
  sql: string
  /** Milliseconds since the epoch. */
  at: number
}

/** The texts of the studio; `{name}` marks a value. */
export interface DbStudioLabels {
  tables: string
  search: string
  noTables: string
  newQuery: string
  schema: string
  /** `{count}`. */
  rowCount: string
  tabs: string
  close: string
  closePending: string
  data: string
  structure: string
  relations: string
  views: string
  refresh: string
  querySql: string
  /** `{n}`. */
  queryTitle: string
  quickSwitch: string
  quickSwitchHint: string
  noResults: string
  actions: string
  /** `{from}`, `{to}` and `{total}`. */
  range: string
  /** `{from}` and `{to}`. */
  rangeOpen: string
  previous: string
  next: string
  loadFailed: string
  history: string
  noHistory: string
  clearHistory: string
  saved: string
  noSaved: string
  save: string
  saveAs: string
  queryName: string
  deleteSaved: string
  pickRow: string
  rows: string
  noRowsLoaded: string
  foreignKeys: string
  indexes: string
  none: string
  emptyTitle: string
  emptyHint: string
  view: string
}

export const DB_STUDIO_LABELS: DbStudioLabels = {
  tables: "Tables",
  search: "Search tables",
  noTables: "No tables match.",
  newQuery: "New query",
  schema: "Schema",
  rowCount: "{count} rows",
  tabs: "Open tables and queries",
  close: "Close",
  closePending: "This tab has unsaved changes. Close it anyway?",
  data: "Data",
  structure: "Structure",
  relations: "Relations",
  views: "Views",
  refresh: "Refresh",
  querySql: "Query in SQL",
  queryTitle: "Query {n}",
  quickSwitch: "Open a table…",
  quickSwitchHint: "Search tables and actions",
  noResults: "Nothing found.",
  actions: "Actions",
  range: "Rows {from}–{to} of {total}",
  rangeOpen: "Rows {from}–{to}",
  previous: "Previous page",
  next: "Next page",
  loadFailed: "The rows could not be loaded",
  history: "History",
  noHistory: "No queries yet.",
  clearHistory: "Clear history",
  saved: "Saved",
  noSaved: "No saved queries.",
  save: "Save",
  saveAs: "Save query",
  queryName: "Name",
  deleteSaved: "Delete saved query",
  pickRow: "Pick a row to see its relations.",
  rows: "Rows",
  noRowsLoaded: "No rows.",
  foreignKeys: "Foreign keys",
  indexes: "Indexes",
  none: "None.",
  emptyTitle: "Open a table",
  emptyHint: "Pick a table on the left or press ⌘K.",
  view: "View",
}

function fill(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce(
    (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
    template
  )
}

/* -------------------------------------------------------------------------------------------------
 * Query history in localStorage (useSyncExternalStore, no effect)
 * -----------------------------------------------------------------------------------------------*/

const HISTORY_EVENT = "opngw-db-studio-history"

function readHistory(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? "[]"
  } catch {
    return "[]"
  }
}

function subscribeHistory(callback: () => void) {
  window.addEventListener("storage", callback)
  window.addEventListener(HISTORY_EVENT, callback)
  return () => {
    window.removeEventListener("storage", callback)
    window.removeEventListener(HISTORY_EVENT, callback)
  }
}

function writeHistory(key: string, entries: StudioHistoryEntry[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(entries))
  } catch {
    // Storage may be unavailable (private mode): the history just does not persist.
  }
  window.dispatchEvent(new Event(HISTORY_EVENT))
}

function parseHistory(text: string): StudioHistoryEntry[] {
  try {
    const list = JSON.parse(text) as unknown
    return Array.isArray(list)
      ? list.filter(
          (e): e is StudioHistoryEntry =>
            !!e && typeof e.sql === "string" && typeof e.at === "number"
        )
      : []
  } catch {
    return []
  }
}

/** The query history under a localStorage key, and functions to add to and clear it. */
export function useQueryHistory(key: string, limit = 50) {
  const text = React.useSyncExternalStore(
    subscribeHistory,
    () => readHistory(key),
    () => "[]"
  )
  const entries = parseHistory(text)
  const add = (sql: string) => {
    const trimmed = sql.trim()
    if (!trimmed) return
    const current = parseHistory(readHistory(key)).filter(
      (e) => e.sql.trim() !== trimmed
    )
    writeHistory(
      key,
      [{ sql: trimmed, at: Date.now() }, ...current].slice(0, limit)
    )
  }
  const clear = () => writeHistory(key, [])
  return { entries, add, clear }
}

/* -------------------------------------------------------------------------------------------------
 * Tabs
 * -----------------------------------------------------------------------------------------------*/

type TableView = "data" | "structure" | "relations"

type Tab =
  | {
      id: string
      type: "table"
      table: string
      view: TableView
      query: DbQuery
      offset: number
    }
  | { id: string; type: "sql"; title: string; sql: string }
  | { id: "schema"; type: "schema" }

type Loaded = { page: StudioRowsPage } | { error: string }

type RequestKey = {
  table: string
  where: PlainFilter
  sort: DbQuery["sort"]
  offset: number
  limit: number
  version: string
}

function rowLabel(table: StudioTable, row: StudioRow) {
  const key = primaryKeyOf(table)
    .map((c) => formatValue(row[c]))
    .join(", ")
  const text = table.columns.find(
    (c) =>
      !c.primaryKey &&
      !c.references &&
      typeof row[c.name] === "string" &&
      /name|title|email|slug|label/i.test(c.name)
  )
  return text ? `${key} · ${formatValue(row[text.name])}` : key
}

/**
 * Loads one page through the cache and suspends until it is there (React `use`); renders its
 * children with the page.
 */
function Rows({
  promise,
  labels,
  children,
}: {
  promise: Promise<Loaded>
  labels: DbStudioLabels
  children: (page: StudioRowsPage) => React.ReactNode
}) {
  const loaded = React.use(promise)
  if ("error" in loaded)
    return (
      <EmptyState
        className="m-3"
        icon={DatabaseIcon}
        title={labels.loadFailed}
        description={loaded.error}
      />
    )
  return children(loaded.page)
}

function RowsFallback() {
  return (
    <div className="flex flex-1 flex-col gap-2 p-3">
      {Array.from({ length: 8 }, (_, i) => (
        <Skeleton key={i} className="h-6 w-full" />
      ))}
    </div>
  )
}

/**
 * A database studio like Prisma Studio and Drizzle Studio, for SQLite and PostgreSQL alike: the
 * tables on the left (search, row counts, grouped by schema), tabs for open tables, SQL queries
 * and the schema diagram on top (closable, middle-click too), the active view on the right. A
 * table opens as Data (filter bar and editable grid with buffered changes), Structure (columns,
 * foreign keys, indexes) or Relations (a row's related rows with counts); following a foreign
 * key or relation opens the related table filtered to the related rows. The SQL view keeps a
 * history in localStorage and saved queries through callbacks. ⌘K opens a quick switcher,
 * ⌘Enter runs the SQL. The studio fetches nothing itself: rows come from `onLoadRows`, changes
 * go to `onCommit` and statements to `onRunSql`.
 */
export function DbStudio({
  name,
  schema,
  onLoadRows,
  onCommit,
  onRunSql,
  canWrite = true,
  roles,
  savedQueries,
  onSaveQuery,
  onDeleteQuery,
  historyKey = "opngw-db-studio-history",
  pageSize = 500,
  defaultTable,
  version: outerVersion = 0,
  header,
  locale = "en-US",
  labels: custom,
  gridLabels,
  sqlLabels,
  className,
}: {
  /** The database's name, above the table list. */
  name: string
  schema: StudioSchema
  /** One page of a table's rows under a filter and sort. */
  onLoadRows: (request: StudioRowsRequest) => Promise<StudioRowsPage>
  /** Applies the grid's buffered changes; leave out for a read-only studio. */
  onCommit?: (changes: StudioChange[]) => Promise<StudioCommitResult | void>
  /** Runs a statement; leave out to hide the SQL view. */
  onRunSql?: (request: StudioSqlRequest) => Promise<SqlQueryState>
  /** May turn on the SQL write switch. */
  canWrite?: boolean
  /** Roles to run SQL as, the first is the default. */
  roles?: { value: string; label: string }[]
  savedQueries?: StudioSavedQuery[]
  onSaveQuery?: (query: { name: string; sql: string }) => void | Promise<void>
  onDeleteQuery?: (id: string) => void | Promise<void>
  /** The localStorage key of the query history (one per database). */
  historyKey?: string
  /** Rows per page; the grid virtualises them. */
  pageSize?: number
  /** The table open at the start. */
  defaultTable?: string
  /** Change it to reload all rows (e.g. after the data changed elsewhere). */
  version?: number | string
  /** Extra content next to the database's name (e.g. an environment badge). */
  header?: React.ReactNode
  /** Locale of numbers and dates (fixed, so server and client render alike). */
  locale?: string
  labels?: Partial<DbStudioLabels>
  gridLabels?: Partial<DbGridLabels>
  sqlLabels?: Partial<SqlEditorLabels>
  className?: string
}) {
  const labels = { ...DB_STUDIO_LABELS, ...custom }
  const tablesByName = new Map(schema.tables.map((t) => [t.name, t]))
  const initial = defaultTable ?? schema.tables[0]?.name
  const [tabs, setTabs] = React.useState<Tab[]>(() =>
    initial && tablesByName.has(initial)
      ? [
          {
            id: `table:${initial}`,
            type: "table",
            table: initial,
            view: "data",
            query: EMPTY_QUERY,
            offset: 0,
          },
        ]
      : []
  )
  const [activeId, setActiveId] = React.useState<string | null>(
    tabs[0]?.id ?? null
  )
  const [search, setSearch] = React.useState("")
  const [switcher, setSwitcher] = React.useState(false)
  const [innerVersion, setInnerVersion] = React.useState(0)
  const [pending, setPending] = React.useState<Record<string, number>>({})
  const [queryCount, setQueryCount] = React.useState(1)
  const [relationRow, setRelationRow] = React.useState<
    Record<string, string | undefined>
  >({})
  const [cache] = React.useState(() => new Map<string, Promise<Loaded>>())
  const history = useQueryHistory(historyKey)
  const version = `${outerVersion}.${innerVersion}`

  /* Loading -------------------------------------------------------------------------------------*/

  const requestKey = (tab: Extract<Tab, { type: "table" }>) =>
    JSON.stringify({
      table: tab.table,
      where: filterToObject(tab.query.filter),
      sort: tab.query.sort,
      offset: tab.offset,
      limit: pageSize,
      version,
    } satisfies RequestKey)

  const load = (key: string) => {
    let promise = cache.get(key)
    if (!promise) {
      const request = JSON.parse(key) as RequestKey
      promise = onLoadRows({
        table: request.table,
        query: { filter: filterFromObject(request.where), sort: request.sort },
        offset: request.offset,
        limit: request.limit,
      }).then(
        (page) => ({ page }),
        (error: unknown) => ({
          error: error instanceof Error ? error.message : String(error),
        })
      )
      cache.set(key, promise)
    }
    return promise
  }

  const reload = () => {
    cache.clear()
    setInnerVersion((v) => v + 1)
  }

  /* Tabs ----------------------------------------------------------------------------------------*/

  const updateTab = (id: string, change: (tab: Tab) => Tab) =>
    setTabs((list) => list.map((t) => (t.id === id ? change(t) : t)))

  const openTable = (
    table: string,
    options: { query?: DbQuery; view?: TableView } = {}
  ) => {
    if (!tablesByName.has(table)) return
    const id = `table:${table}`
    setTabs((list) => {
      const existing = list.find((t) => t.id === id)
      if (existing && existing.type === "table")
        return list.map((t) =>
          t.id === id && t.type === "table"
            ? {
                ...t,
                view: options.view ?? (options.query ? "data" : t.view),
                query: options.query ?? t.query,
                offset: options.query ? 0 : t.offset,
              }
            : t
        )
      return [
        ...list,
        {
          id,
          type: "table",
          table,
          view: options.view ?? "data",
          query: options.query ?? EMPTY_QUERY,
          offset: 0,
        },
      ]
    })
    setActiveId(id)
  }

  const openQuery = (sql = "", title?: string) => {
    const id = `sql:${queryCount}`
    setTabs((list) => [
      ...list,
      {
        id,
        type: "sql",
        title: title ?? fill(labels.queryTitle, { n: queryCount }),
        sql,
      },
    ])
    setQueryCount((n) => n + 1)
    setActiveId(id)
  }

  const openSchema = () => {
    setTabs((list) =>
      list.some((t) => t.id === "schema")
        ? list
        : [...list, { id: "schema", type: "schema" }]
    )
    setActiveId("schema")
  }

  const closeTab = (id: string) => {
    if ((pending[id] ?? 0) > 0 && !window.confirm(labels.closePending)) return
    const index = tabs.findIndex((t) => t.id === id)
    const rest = tabs.filter((t) => t.id !== id)
    setTabs(rest)
    setPending((p) => ({ ...p, [id]: 0 }))
    if (activeId === id)
      setActiveId(rest[Math.min(index, rest.length - 1)]?.id ?? null)
  }

  const followReference = (reference: {
    table: string
    column: string
    value: StudioValue
  }) =>
    openTable(reference.table, {
      query: {
        sort: [],
        filter: {
          id: "root",
          combinator: "and",
          items: [
            {
              id: filterId(),
              column: reference.column,
              operator: "eq",
              value: formatValue(reference.value),
            },
          ],
        },
      },
    })

  const followRelation = (target: DbRelationTarget) =>
    openTable(target.table, { query: { filter: target.filter, sort: [] } })

  const countRelation = async (relation: StudioRelation, row: StudioRow) => {
    const page = await onLoadRows({
      table: relation.target,
      query: {
        sort: [],
        filter: {
          id: "root",
          combinator: "and",
          items: relation.targetColumns.map((column, i) => ({
            id: filterId(),
            column,
            operator: "eq" as const,
            value: formatValue(row[relation.columns[i]]),
          })),
        },
      },
      offset: 0,
      limit: 0,
    })
    return page.total ?? page.rows.length
  }

  /* Keyboard: ⌘K and ⌘Enter ---------------------------------------------------------------------*/

  const root = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return
      const onKey = (event: KeyboardEvent) => {
        const focus = document.activeElement
        const inside =
          !focus || focus === document.body || node.contains(focus as Node)
        if (!inside || !(event.metaKey || event.ctrlKey)) return
        if (event.key.toLowerCase() === "k") {
          event.preventDefault()
          event.stopPropagation()
          setSwitcher((open) => !open)
        } else if (
          event.key === "Enter" &&
          !(focus instanceof HTMLTextAreaElement)
        ) {
          const form = node.querySelector<HTMLFormElement>(
            '[data-studio-panel="active"] [data-slot="sql-editor"] form'
          )
          if (form) {
            event.preventDefault()
            form.requestSubmit()
          }
        }
      }
      window.addEventListener("keydown", onKey, true)
      return () => window.removeEventListener("keydown", onKey, true)
    },
    [setSwitcher]
  )

  /* Sidebar -------------------------------------------------------------------------------------*/

  const needle = search.trim().toLowerCase()
  const shown = schema.tables.filter((t) =>
    `${t.schema ?? ""}.${t.name}`.toLowerCase().includes(needle)
  )
  const groups = [...new Set(shown.map((t) => t.schema ?? ""))]
  const number = new Intl.NumberFormat(locale ?? "en-US", {
    notation: "compact",
  })

  const sidebar = (
    <aside
      aria-label={labels.tables}
      className="flex max-h-[40svh] shrink-0 flex-col border-b md:max-h-none md:w-64 md:border-r md:border-b-0"
    >
      <div className="flex h-11 shrink-0 items-center gap-2 border-b px-3">
        <DatabaseIcon className="size-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate text-sm font-medium">
          {name}
        </span>
        <Badge variant="outline" className="font-mono text-[0.65rem]">
          {schema.dialect === "postgres" ? "PostgreSQL" : "SQLite"}
        </Badge>
        {header}
      </div>
      <div className="flex flex-col gap-1 border-b p-2">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label={labels.search}
            placeholder={labels.search}
            className="h-8 pl-7 text-sm"
          />
        </div>
        <div className="flex gap-1">
          {onRunSql && (
            <Button
              variant="ghost"
              size="sm"
              className="flex-1 justify-start"
              onClick={() => openQuery()}
            >
              <TerminalIcon data-icon="inline-start" />
              {labels.newQuery}
            </Button>
          )}
          <Button
            variant={activeId === "schema" ? "secondary" : "ghost"}
            size="sm"
            className="flex-1 justify-start"
            onClick={openSchema}
          >
            <WorkflowIcon data-icon="inline-start" />
            {labels.schema}
          </Button>
        </div>
      </div>
      <nav
        aria-label={labels.tables}
        className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-2"
      >
        {groups.map((group) => (
          <div key={group} className="flex flex-col gap-0.5">
            {(groups.length > 1 || group) && (
              <span className="px-2 pt-2 pb-1 font-mono text-[0.7rem] font-medium text-muted-foreground">
                {group || labels.tables}
              </span>
            )}
            {shown
              .filter((t) => (t.schema ?? "") === group)
              .map((t) => {
                const id = `table:${t.name}`
                const current = activeId === id
                const Icon = t.kind === "view" ? EyeIcon : TableIcon
                return (
                  <button
                    key={t.name}
                    type="button"
                    aria-current={current ? "page" : undefined}
                    onClick={() => openTable(t.name)}
                    className={cn(
                      "flex min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm",
                      current
                        ? "bg-muted font-medium text-foreground"
                        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                    )}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="min-w-0 flex-1 truncate font-mono text-xs">
                      {t.name}
                    </span>
                    {(pending[id] ?? 0) > 0 && (
                      <span
                        aria-hidden
                        className="size-1.5 shrink-0 rounded-full bg-warning"
                      />
                    )}
                    {t.rowCount !== undefined && (
                      <span
                        className="font-mono text-[0.7rem] text-muted-foreground tabular-nums"
                        title={fill(labels.rowCount, {
                          count: t.rowCount.toLocaleString(locale ?? "en-US"),
                        })}
                      >
                        {number.format(t.rowCount)}
                      </span>
                    )}
                  </button>
                )
              })}
          </div>
        ))}
        {shown.length === 0 && (
          <span className="px-2 py-1 text-sm text-muted-foreground">
            {labels.noTables}
          </span>
        )}
      </nav>
      <div className="hidden shrink-0 items-center gap-2 border-t px-3 py-2 text-xs text-muted-foreground md:flex">
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
        {labels.quickSwitch}
      </div>
    </aside>
  )

  /* Tab bar -------------------------------------------------------------------------------------*/

  const tabTitle = (tab: Tab) =>
    tab.type === "table"
      ? tab.table
      : tab.type === "sql"
        ? tab.title
        : labels.schema

  const tabIcon = (tab: Tab) =>
    tab.type === "table"
      ? tablesByName.get(tab.table)?.kind === "view"
        ? EyeIcon
        : TableIcon
      : tab.type === "sql"
        ? TerminalIcon
        : WorkflowIcon

  const tabBar = (
    <div className="flex h-11 shrink-0 items-end shadow-[inset_0_-1px_0_var(--color-border)]">
      <UnderlineTabsList aria-label={labels.tabs} className="flex-1">
        {tabs.map((tab) => {
          const Icon = tabIcon(tab)
          return (
            <div
              key={tab.id}
              className="group/tab relative flex shrink-0 items-center"
              onAuxClick={(event) => {
                if (event.button === 1) {
                  event.preventDefault()
                  closeTab(tab.id)
                }
              }}
            >
              <UnderlineTabsTrigger value={tab.id} className="max-w-56 pr-8">
                <Icon className="size-3.5 shrink-0" />
                <span className="truncate font-mono text-xs">
                  {tabTitle(tab)}
                </span>
                {(pending[tab.id] ?? 0) > 0 && (
                  <span
                    aria-hidden
                    className="size-1.5 shrink-0 rounded-full bg-warning"
                  />
                )}
              </UnderlineTabsTrigger>
              <button
                type="button"
                aria-label={`${labels.close} ${tabTitle(tab)}`}
                onClick={() => closeTab(tab.id)}
                className="absolute right-1.5 inline-flex size-5 items-center justify-center rounded text-muted-foreground opacity-60 group-hover/tab:opacity-100 hover:bg-muted hover:text-foreground"
              >
                <XIcon className="size-3" />
              </button>
            </div>
          )
        })}
      </UnderlineTabsList>
      {onRunSql && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={labels.newQuery}
          onClick={() => openQuery()}
          className="m-2 shrink-0"
        >
          <PlusIcon />
        </Button>
      )}
    </div>
  )

  /* Views ---------------------------------------------------------------------------------------*/

  const tableView = (tab: Extract<Tab, { type: "table" }>) => {
    const table = tablesByName.get(tab.table)
    if (!table) return null
    const promise = load(requestKey(tab))
    const viewButton = (view: TableView, label: string) => (
      <button
        key={view}
        type="button"
        aria-pressed={tab.view === view}
        onClick={() => updateTab(tab.id, (t) => ({ ...t, view }))}
        className={cn(
          "rounded-md px-2 py-1 text-sm",
          tab.view === view
            ? "bg-muted font-medium text-foreground"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        {label}
      </button>
    )
    const toolbar = (
      <div className="flex h-11 shrink-0 items-center gap-3 border-b pr-2 pl-3">
        <span className="truncate font-mono text-sm font-medium">
          {table.schema ? `${table.schema}.${table.name}` : table.name}
        </span>
        {table.kind === "view" && <Badge variant="outline">view</Badge>}
        <div
          role="group"
          aria-label={labels.views}
          className="flex items-center gap-1"
        >
          {viewButton("data", labels.data)}
          {viewButton("structure", labels.structure)}
          {viewButton("relations", labels.relations)}
        </div>
        <div className="ml-auto flex items-center gap-1">
          {onRunSql && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={labels.querySql}
              title={labels.querySql}
              onClick={() => {
                const q = (n: string) => `"${n.replaceAll('"', '""')}"`
                openQuery(
                  `SELECT * FROM ${table.schema ? `${q(table.schema)}.` : ""}${q(table.name)} LIMIT 100;`
                )
              }}
            >
              <TerminalIcon />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={labels.refresh}
            title={labels.refresh}
            onClick={reload}
          >
            <RefreshCwIcon />
          </Button>
        </div>
      </div>
    )

    if (tab.view === "structure") {
      const fks = table.columns.filter((c) => c.references)
      const columns: TableColumnInfo[] = table.columns.map((c) => ({
        name: c.name,
        type: c.type,
        nullable: c.nullable,
        default: c.default ?? null,
        primary_key: !!c.primaryKey,
      }))
      return (
        <>
          {toolbar}
          <div className="flex min-h-0 flex-1 flex-col overflow-auto">
            <TableStructure
              columns={columns}
              id={`db-studio-structure-${table.name}`}
            />
            <div className="grid gap-4 border-t p-3 md:grid-cols-2">
              <section className="flex flex-col gap-1.5">
                <h3 className="text-xs font-medium text-muted-foreground">
                  {labels.foreignKeys}
                </h3>
                {fks.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{labels.none}</p>
                ) : (
                  <ul className="flex flex-col gap-1 font-mono text-xs">
                    {fks.map((c) => (
                      <li key={c.name}>
                        {c.name} →{" "}
                        <button
                          type="button"
                          className="underline-offset-4 hover:underline"
                          onClick={() => openTable(c.references!.table)}
                        >
                          {c.references!.table}.{c.references!.column}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <section className="flex flex-col gap-1.5">
                <h3 className="text-xs font-medium text-muted-foreground">
                  {labels.indexes}
                </h3>
                {Object.keys(table.indexes ?? {}).length === 0 ? (
                  <p className="text-sm text-muted-foreground">{labels.none}</p>
                ) : (
                  <ul className="flex flex-col gap-1 font-mono text-xs">
                    {Object.entries(table.indexes ?? {}).map(([n, sql]) => (
                      <li key={n} className="break-all" title={sql}>
                        {sql}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </>
      )
    }

    if (tab.view === "relations") {
      const picked = relationRow[tab.id]
      return (
        <>
          {toolbar}
          <div className="flex min-h-0 flex-1 flex-col md:flex-row">
            <React.Suspense fallback={<RowsFallback />}>
              <Rows promise={promise} labels={labels}>
                {(page) => {
                  const row =
                    page.rows.find((r) => rowId(table, r) === picked) ??
                    page.rows[0]
                  return (
                    <>
                      <nav
                        aria-label={labels.rows}
                        className="flex max-h-[30svh] shrink-0 flex-col gap-0.5 overflow-y-auto border-b p-2 md:max-h-none md:w-64 md:border-r md:border-b-0"
                      >
                        {page.rows.length === 0 && (
                          <span className="px-2 py-1 text-sm text-muted-foreground">
                            {labels.noRowsLoaded}
                          </span>
                        )}
                        {page.rows.slice(0, 200).map((r) => {
                          const id = rowId(table, r)
                          const current = row === r
                          return (
                            <button
                              key={id}
                              type="button"
                              aria-current={current ? "true" : undefined}
                              onClick={() =>
                                setRelationRow((m) => ({ ...m, [tab.id]: id }))
                              }
                              className={cn(
                                "truncate rounded-md px-2 py-1 text-left font-mono text-xs",
                                current
                                  ? "bg-muted font-medium text-foreground"
                                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                              )}
                            >
                              {rowLabel(table, r)}
                            </button>
                          )
                        })}
                      </nav>
                      <div className="min-h-0 flex-1 overflow-y-auto p-4">
                        {row ? (
                          <DbRelations
                            schema={schema}
                            table={table.name}
                            row={row}
                            onCount={countRelation}
                            onOpen={followRelation}
                            version={version}
                            locale={locale}
                          />
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            {labels.pickRow}
                          </p>
                        )}
                      </div>
                    </>
                  )
                }}
              </Rows>
            </React.Suspense>
          </div>
        </>
      )
    }

    return (
      <>
        {toolbar}
        <DbFilterBar
          table={table}
          value={tab.query}
          onChange={(query) =>
            updateTab(tab.id, (t) => ({ ...t, query, offset: 0 }))
          }
        />
        <TableData
          tabId={tab.id}
          table={table}
          schema={schema}
          query={tab.query}
          offset={tab.offset}
          pageSize={pageSize}
          requestKey={requestKey(tab)}
          load={load}
          version={version}
          locale={locale}
          labels={labels}
          gridLabels={gridLabels}
          onCommit={
            onCommit
              ? async (changes) => {
                  const result = await onCommit(changes)
                  reload()
                  return result
                }
              : undefined
          }
          onQueryChange={(query) =>
            updateTab(tab.id, (t) => ({ ...t, query, offset: 0 }))
          }
          onOffsetChange={(offset) =>
            updateTab(tab.id, (t) => ({ ...t, offset }))
          }
          onPendingChange={(count) =>
            setPending((p) =>
              p[tab.id] === count ? p : { ...p, [tab.id]: count }
            )
          }
          onOpenReference={followReference}
          onOpenRelation={followRelation}
          countRelation={countRelation}
        />
      </>
    )
  }

  const sqlView = (tab: Extract<Tab, { type: "sql" }>) => (
    <SqlView
      key={tab.id}
      tab={tab}
      locale={locale}
      labels={labels}
      sqlLabels={sqlLabels}
      canWrite={canWrite}
      roles={roles}
      history={history}
      savedQueries={savedQueries}
      onSaveQuery={onSaveQuery}
      onDeleteQuery={onDeleteQuery}
      onChange={(sql) => updateTab(tab.id, (t) => ({ ...t, sql }))}
      onRun={async (request) => {
        history.add(request.sql)
        const state = await onRunSql!(request)
        if (request.write && !state.error) reload()
        return state
      }}
    />
  )

  return (
    <div
      ref={root}
      data-slot="db-studio"
      className={cn(
        "flex h-full min-h-0 flex-col bg-background md:flex-row",
        className
      )}
    >
      {sidebar}
      <UnderlineTabs
        value={activeId}
        onValueChange={setActiveId}
        className="min-h-0 min-w-0 flex-1 gap-0"
      >
        {tabBar}
        {tabs.length === 0 && (
          <EmptyState
            className="m-3"
            icon={TableIcon}
            title={labels.emptyTitle}
            description={labels.emptyHint}
          />
        )}
        {tabs.map((tab) => (
          <UnderlineTabsContent
            key={tab.id}
            value={tab.id}
            keepMounted
            data-studio-panel={tab.id === activeId ? "active" : undefined}
            className="flex min-h-0 flex-1 flex-col text-[length:inherit] data-[studio-panel]:flex [&[hidden]]:hidden"
          >
            {tab.type === "table" ? (
              tableView(tab)
            ) : tab.type === "sql" ? (
              onRunSql && sqlView(tab)
            ) : (
              <DbSchemaDiagram
                schema={schema}
                locale={locale}
                activeTable={
                  tabs.find(
                    (t): t is Extract<Tab, { type: "table" }> =>
                      t.type === "table"
                  )?.table
                }
                onOpenTable={(t) => openTable(t)}
              />
            )}
          </UnderlineTabsContent>
        ))}
      </UnderlineTabs>
      <CommandDialog
        open={switcher}
        onOpenChange={setSwitcher}
        title={labels.quickSwitch}
        description={labels.quickSwitchHint}
      >
        <Command>
          <CommandInput placeholder={labels.quickSwitch} />
          <CommandList>
            <CommandEmpty>{labels.noResults}</CommandEmpty>
            <CommandGroup heading={labels.tables}>
              {schema.tables.map((t) => (
                <CommandItem
                  key={t.name}
                  value={`${t.schema ?? ""} ${t.name}`}
                  onSelect={() => {
                    setSwitcher(false)
                    openTable(t.name)
                  }}
                >
                  {t.kind === "view" ? <EyeIcon /> : <TableIcon />}
                  <span className="font-mono text-xs">
                    {t.schema ? `${t.schema}.` : ""}
                    {t.name}
                  </span>
                  {t.rowCount !== undefined && (
                    <CommandShortcut>
                      {t.rowCount.toLocaleString(locale ?? "en-US")}
                    </CommandShortcut>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading={labels.actions}>
              {onRunSql && (
                <CommandItem
                  value={labels.newQuery}
                  onSelect={() => {
                    setSwitcher(false)
                    openQuery()
                  }}
                >
                  <TerminalIcon />
                  {labels.newQuery}
                </CommandItem>
              )}
              <CommandItem
                value={labels.schema}
                onSelect={() => {
                  setSwitcher(false)
                  openSchema()
                }}
              >
                <WorkflowIcon />
                {labels.schema}
              </CommandItem>
              {(savedQueries ?? []).map((q) => (
                <CommandItem
                  key={q.id}
                  value={`saved ${q.name}`}
                  onSelect={() => {
                    setSwitcher(false)
                    openQuery(q.sql, q.name)
                  }}
                >
                  <StarIcon />
                  {q.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  )
}

/** The Data view: loads the page (deferred, so the old rows stay while new ones load). */
function TableData({
  tabId,
  table,
  schema,
  query,
  offset,
  pageSize,
  requestKey,
  load,
  version,
  locale,
  labels,
  gridLabels,
  onCommit,
  onQueryChange,
  onOffsetChange,
  onPendingChange,
  onOpenReference,
  onOpenRelation,
  countRelation,
}: {
  tabId: string
  table: StudioTable
  schema: StudioSchema
  query: DbQuery
  offset: number
  pageSize: number
  requestKey: string
  load: (key: string) => Promise<Loaded>
  version: string
  locale: string
  labels: DbStudioLabels
  gridLabels?: Partial<DbGridLabels>
  onCommit?: (changes: StudioChange[]) => Promise<StudioCommitResult | void>
  onQueryChange: (query: DbQuery) => void
  onOffsetChange: (offset: number) => void
  onPendingChange: (count: number) => void
  onOpenReference: (reference: {
    table: string
    column: string
    value: StudioValue
  }) => void
  onOpenRelation: (target: DbRelationTarget) => void
  countRelation: (relation: StudioRelation, row: StudioRow) => Promise<number>
}) {
  const deferred = React.useDeferredValue(requestKey)
  const loading = deferred !== requestKey
  const hasRelations = schemaRelations(schema).some(
    (r) => r.table === table.name
  )
  return (
    <React.Suspense fallback={<RowsFallback />}>
      <Rows promise={load(deferred)} labels={labels}>
        {(page) => {
          const from = page.rows.length > 0 ? offset + 1 : 0
          const to = offset + page.rows.length
          const more =
            page.total !== undefined
              ? to < page.total
              : page.rows.length >= pageSize
          return (
            <DbGrid
              key={`${tabId}`}
              table={table}
              rows={page.rows}
              total={page.total}
              rowOffset={offset}
              loading={loading}
              onCommit={onCommit}
              sort={query.sort}
              onSortChange={(sort) => onQueryChange({ ...query, sort })}
              onOpenReference={onOpenReference}
              onPendingChange={onPendingChange}
              labels={gridLabels}
              renderDetail={
                hasRelations
                  ? (row, { close }) => (
                      <DbRelations
                        schema={schema}
                        table={table.name}
                        row={row}
                        onCount={countRelation}
                        onOpen={(target) => {
                          close()
                          onOpenRelation(target)
                        }}
                        version={version}
                        locale={locale}
                        className="border-t pt-4"
                      />
                    )
                  : undefined
              }
              footer={
                <div className="flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-2 border-t px-3 py-1 font-mono text-xs text-muted-foreground">
                  <span>
                    {page.total !== undefined
                      ? fill(labels.range, {
                          from: from.toLocaleString(locale ?? "en-US"),
                          to: to.toLocaleString(locale ?? "en-US"),
                          total: page.total.toLocaleString(locale ?? "en-US"),
                        })
                      : fill(labels.rangeOpen, {
                          from: from.toLocaleString(locale ?? "en-US"),
                          to: to.toLocaleString(locale ?? "en-US"),
                        })}
                  </span>
                  <span className="flex items-center">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={labels.previous}
                      disabled={offset === 0}
                      onClick={() =>
                        onOffsetChange(Math.max(0, offset - pageSize))
                      }
                    >
                      <ChevronLeftIcon />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={labels.next}
                      disabled={!more}
                      onClick={() => onOffsetChange(offset + pageSize)}
                    >
                      <ChevronRightIcon />
                    </Button>
                  </span>
                </div>
              }
            />
          )
        }}
      </Rows>
    </React.Suspense>
  )
}

/** The SQL view: the editor with history and saved queries in its toolbar. */
function SqlView({
  tab,
  locale,
  labels,
  sqlLabels,
  canWrite,
  roles,
  history,
  savedQueries,
  onSaveQuery,
  onDeleteQuery,
  onChange,
  onRun,
}: {
  tab: Extract<Tab, { type: "sql" }>
  locale: string
  labels: DbStudioLabels
  sqlLabels?: Partial<SqlEditorLabels>
  canWrite: boolean
  roles?: { value: string; label: string }[]
  history: ReturnType<typeof useQueryHistory>
  savedQueries?: StudioSavedQuery[]
  onSaveQuery?: (query: { name: string; sql: string }) => void | Promise<void>
  onDeleteQuery?: (id: string) => void | Promise<void>
  onChange: (sql: string) => void
  onRun: (request: StudioSqlRequest) => Promise<SqlQueryState>
}) {
  const [saveOpen, setSaveOpen] = React.useState(false)
  const [saveName, setSaveName] = React.useState("")
  const when = new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "short",
    timeStyle: "short",
  })
  const toolbar = (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
          <HistoryIcon data-icon="inline-start" />
          {labels.history}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-96 max-w-[90vw]">
          <DropdownMenuGroup>
            <DropdownMenuLabel>{labels.history}</DropdownMenuLabel>
            {history.entries.length === 0 && (
              <p className="px-2 py-1.5 text-sm text-muted-foreground">
                {labels.noHistory}
              </p>
            )}
            {history.entries.slice(0, 20).map((entry) => (
              <DropdownMenuItem
                key={`${entry.at}-${entry.sql}`}
                onClick={() => onChange(entry.sql)}
                className="flex-col items-start gap-0.5"
              >
                <span className="line-clamp-2 font-mono text-xs break-all">
                  {entry.sql}
                </span>
                <span className="text-[0.7rem] text-muted-foreground">
                  {when.format(entry.at)}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          {history.entries.length > 0 && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={history.clear}>
                <Trash2Icon />
                {labels.clearHistory}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {savedQueries && (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
            <StarIcon data-icon="inline-start" />
            {labels.saved}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 max-w-[90vw]">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{labels.saved}</DropdownMenuLabel>
              {savedQueries.length === 0 && (
                <p className="px-2 py-1.5 text-sm text-muted-foreground">
                  {labels.noSaved}
                </p>
              )}
              {savedQueries.map((q) => (
                <DropdownMenuItem
                  key={q.id}
                  onClick={() => onChange(q.sql)}
                  className="group/saved"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm">{q.name}</span>
                    <span className="truncate font-mono text-[0.7rem] text-muted-foreground">
                      {q.sql}
                    </span>
                  </span>
                  {onDeleteQuery && (
                    <span
                      role="button"
                      tabIndex={-1}
                      aria-label={labels.deleteSaved}
                      onClick={(event) => {
                        event.stopPropagation()
                        void onDeleteQuery(q.id)
                      }}
                      className="rounded p-0.5 text-muted-foreground group-hover/saved:opacity-100 hover:text-destructive pointer-fine:opacity-0"
                    >
                      <Trash2Icon className="size-3.5" />
                    </span>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {onSaveQuery && (
        <Popover open={saveOpen} onOpenChange={setSaveOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="sm"
                disabled={tab.sql.trim() === ""}
              />
            }
          >
            <SaveIcon data-icon="inline-start" />
            {labels.save}
          </PopoverTrigger>
          <PopoverContent align="end" className="w-72">
            <form
              className="flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                if (!saveName.trim()) return
                void onSaveQuery({ name: saveName.trim(), sql: tab.sql })
                setSaveName("")
                setSaveOpen(false)
              }}
            >
              <label className="text-sm font-medium" htmlFor={`save-${tab.id}`}>
                {labels.saveAs}
              </label>
              <Input
                id={`save-${tab.id}`}
                autoFocus
                value={saveName}
                placeholder={labels.queryName}
                onChange={(event) => setSaveName(event.target.value)}
              />
              <Button type="submit" size="sm" disabled={!saveName.trim()}>
                {labels.save}
              </Button>
            </form>
          </PopoverContent>
        </Popover>
      )}
    </>
  )
  return (
    <SqlEditor
      value={tab.sql}
      onValueChange={onChange}
      canWrite={canWrite}
      roles={roles}
      labels={sqlLabels}
      toolbar={toolbar}
      action={async (_state, formData) => {
        const sql = String(formData.get("sql") ?? "")
        const role = formData.get("role")
        return onRun({
          sql,
          write: formData.get("write") === "on",
          role: typeof role === "string" && role ? role : undefined,
        })
      }}
    />
  )
}
