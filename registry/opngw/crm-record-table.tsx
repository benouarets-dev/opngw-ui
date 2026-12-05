"use client"

import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  Columns3Icon,
  KanbanIcon,
  ListFilterIcon,
  ListIcon,
  PencilIcon,
  PlusIcon,
  Rows3Icon,
  SearchIcon,
  Trash2Icon,
  UserCheckIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  byId,
  type CrmObjectType,
  type CrmUser,
  fill,
  formatMoney,
  mergeLabels,
} from "@/components/opngw/crm"
import { RecordAvatar } from "@/components/opngw/crm-badges"
import {
  type CrmFilter,
  CrmFilterBuilder,
  describeCondition,
  filterSize,
  matchesFilter,
} from "@/components/opngw/crm-filter-builder"
import {
  formatPropertyValue,
  type PropertyDef,
  type RelationOption,
} from "@/components/opngw/crm-properties-panel"
import {
  compareSortValues,
  type SortValue,
} from "@/components/opngw/data-table-view"
import { MultiSelect } from "@/components/opngw/multi-select"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { UserAvatar } from "@/components/opngw/user-avatar"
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/** A record as a row: its id and its property values by key. */
export interface RecordRow {
  id: string
  values: Record<string, unknown>
}

export type RecordLayout = "table" | "board" | "list"

/** A saved view: filters, sort, grouping, visible columns and layout. */
export interface SavedView {
  id: string
  name: string
  filter: CrmFilter
  sort?: { key: string; dir: "asc" | "desc" }
  groupBy?: string
  /** Visible columns in order (the primary column is always first). */
  columns: string[]
  layout: RecordLayout
  /** Board: the select or user property whose values are the columns. */
  boardBy?: string
  /** Cannot be renamed or deleted. */
  locked?: boolean
}

/** The texts of the record table. */
export interface CrmRecordTableLabels {
  views: string
  newView: string
  /** `{n}` of the new view. */
  untitled: string
  save: string
  saveAs: string
  reset: string
  rename: string
  deleteView: string
  search: string
  filter: string
  /** `{count}` conditions. */
  filterCount: string
  sort: string
  sortBy: string
  ascending: string
  descending: string
  noSort: string
  groupBy: string
  noGroup: string
  columns: string
  moveUp: string
  moveDown: string
  layout: string
  layouts: Record<RecordLayout, string>
  boardBy: string
  selectAll: string
  /** `{name}`. */
  select: string
  /** `{count}` selected. */
  selected: string
  clearSelection: string
  bulkEdit: string
  assign: string
  delete: string
  /** `{name}` / `{label}`. */
  edit: string
  open: string
  /** `{from}`–`{to}` of `{total}`. */
  range: string
  previous: string
  next: string
  empty: string
  emptyFiltered: string
  /** `{count}` records. */
  count: string
  none: string
  /** `{name}` moved to `{value}`. */
  moved: string
  /** `{name}`. */
  moveTo: string
  more: string
  bulkDialog: {
    title: string
    description: string
    property: string
    value: string
    apply: string
    cancel: string
  }
  deleteDialog: {
    title: string
    description: string
    confirm: string
    cancel: string
  }
  yes: string
  no: string
  create: string
}

export const CRM_RECORD_TABLE_LABELS: CrmRecordTableLabels = {
  views: "Views",
  newView: "New view",
  untitled: "Untitled view {n}",
  save: "Save view",
  saveAs: "Save as new view",
  reset: "Reset",
  rename: "Rename",
  deleteView: "Delete view",
  search: "Search records",
  filter: "Filter",
  filterCount: "{count} filters",
  sort: "Sort",
  sortBy: "Sort by",
  ascending: "Ascending",
  descending: "Descending",
  noSort: "No sorting",
  groupBy: "Group by",
  noGroup: "No grouping",
  columns: "Columns",
  moveUp: "Move {label} up",
  moveDown: "Move {label} down",
  layout: "Layout",
  layouts: { table: "Table", board: "Board", list: "List" },
  boardBy: "Columns by",
  selectAll: "Select all on this page",
  select: "Select {name}",
  selected: "{count} selected",
  clearSelection: "Clear selection",
  bulkEdit: "Edit",
  assign: "Assign",
  delete: "Delete",
  edit: "Edit {label} of {name}",
  open: "Open {name}",
  range: "{from}–{to} of {total}",
  previous: "Previous page",
  next: "Next page",
  empty: "No records yet.",
  emptyFiltered: "No records match these filters.",
  count: "{count} records",
  none: "No value",
  moved: "{name} moved to {value}",
  moveTo: "Move {name} to",
  more: "+{count} more",
  bulkDialog: {
    title: "Edit {count} records",
    description: "The value replaces the current one on every selected record.",
    property: "Property",
    value: "New value",
    apply: "Update records",
    cancel: "Cancel",
  },
  deleteDialog: {
    title: "Delete {count} records?",
    description: "Deleted records go to the recycle bin for 90 days.",
    confirm: "Delete",
    cancel: "Cancel",
  },
  yes: "Yes",
  no: "No",
  create: "New record",
}

let viewSeq = 0
/** A fresh id for a saved view. */
const nextViewId = () => `view-${Date.now().toString(36)}-${++viewSeq}`

const GROUPABLE = new Set(["select", "user", "checkbox", "relation", "rating"])
const NO_INLINE = new Set(["relation"])

type Editing = { id: string; key: string } | null

function sortValue(
  def: PropertyDef | undefined,
  v: unknown,
  users: CrmUser[]
): SortValue {
  if (v === undefined || v === null || v === "") return undefined
  if (!def) return String(v)
  if (def.type === "number" || def.type === "currency" || def.type === "rating")
    return Number(v)
  if (def.type === "checkbox") return v ? 1 : 0
  if (def.type === "user") return byId(users, String(v))?.name ?? String(v)
  if (def.type === "select") {
    const i = def.options?.findIndex((o) => o.value === v) ?? -1
    return i >= 0 ? i : String(v)
  }
  if (Array.isArray(v)) return v.join(",")
  return String(v)
}

/**
 * The records index of a CRM (Attio / HubSpot / Twenty object views): saved views as tabs, a
 * search, filters with AND / OR groups, sorting, grouping, a column picker with order, and three
 * layouts: a table with inline editing (double-click or Enter on a cell, Enter to save, Escape to
 * cancel), a board grouped by a select or user property with drag and drop (and a keyboard menu),
 * and a dense list. Rows are selected for bulk edit, assign and delete; the table pages through
 * long lists.
 *
 * The view's changes stay local until "Save view" (`onViewsChange`); every value change goes to
 * `onCellChange` / `onBulkChange`, and `rows` stays the source of truth.
 */
export function CrmRecordTable({
  objectType,
  properties,
  primaryKey,
  subtitleKey,
  emailKey,
  rows,
  views: viewsProp,
  onViewsChange,
  defaultViewId,
  onCellChange,
  onBulkChange,
  onDelete,
  onOpen,
  onCreate,
  users = [],
  relations = [],
  ownerKey = "owner",
  now,
  pageSize = 25,
  density = "default",
  locale = "en-US",
  currency = "EUR",
  labels: custom,
  className,
}: {
  objectType: CrmObjectType
  properties: PropertyDef[]
  /** The property shown as the record's name (first, sticky column). */
  primaryKey: string
  /** A property shown under the name. */
  subtitleKey?: string
  /** The property that picks the avatar colour. */
  emailKey?: string
  rows: RecordRow[]
  views: SavedView[]
  onViewsChange?: (views: SavedView[]) => void
  defaultViewId?: string
  onCellChange?: (id: string, key: string, value: unknown) => void
  onBulkChange?: (ids: string[], key: string, value: unknown) => void
  onDelete?: (ids: string[]) => void
  onOpen?: (id: string) => void
  onCreate?: () => void
  users?: CrmUser[]
  relations?: RelationOption[]
  /** The user property that "Assign" sets. */
  ownerKey?: string
  /** ISO date-time, for relative date filters. */
  now: string
  pageSize?: number
  density?: "default" | "compact"
  locale?: string
  currency?: string
  labels?: Partial<CrmRecordTableLabels>
  className?: string
}) {
  const labels = mergeLabels(CRM_RECORD_TABLE_LABELS, custom)
  const [ownViews, setOwnViews] = React.useState(viewsProp)
  const views = onViewsChange ? viewsProp : ownViews
  const [viewId, setViewId] = React.useState(
    defaultViewId ?? views[0]?.id ?? ""
  )
  const saved = views.find((v) => v.id === viewId) ?? views[0]!
  const [draft, setDraft] = React.useState<SavedView>(saved)
  const [query, setQuery] = React.useState("")
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const [editing, setEditing] = React.useState<Editing>(null)
  const [page, setPage] = React.useState(0)
  const [collapsed, setCollapsed] = React.useState<Set<string>>(new Set())
  const [bulkOpen, setBulkOpen] = React.useState(false)
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState("")

  const view = draft.id === saved.id ? draft : saved
  const dirty = JSON.stringify(view) !== JSON.stringify(saved)
  const defs = new Map(properties.map((p) => [p.key, p]))
  const primary = defs.get(primaryKey)!
  const columns = view.columns.filter((k) => k !== primaryKey && defs.has(k))
  const fmt = {
    locale,
    currency,
    users,
    relations,
    yes: labels.yes,
    no: labels.no,
  }

  function saveViews(next: SavedView[]) {
    if (onViewsChange) onViewsChange(next)
    else setOwnViews(next)
  }
  function patch(p: Partial<SavedView>) {
    setDraft({ ...view, ...p })
    setPage(0)
  }
  function switchView(id: string) {
    const v = views.find((x) => x.id === id)
    if (!v) return
    setViewId(id)
    setDraft(v)
    setSelected(new Set())
    setPage(0)
  }

  // Filter, search, sort.
  const q = query.trim().toLowerCase()
  const filtered = rows.filter(
    (r) =>
      matchesFilter(r.values, view.filter, now) &&
      (!q ||
        [primaryKey, subtitleKey, emailKey].some(
          (k) =>
            k &&
            String(r.values[k] ?? "")
              .toLowerCase()
              .includes(q)
        ))
  )
  const sorted = view.sort
    ? [...filtered].sort((a, b) => {
        const def = defs.get(view.sort!.key)
        const x = sortValue(def, a.values[view.sort!.key], users)
        const y = sortValue(def, b.values[view.sort!.key], users)
        // Empty values stay last in both directions.
        if (x === undefined || y === undefined)
          return x === y ? 0 : x === undefined ? 1 : -1
        const c = compareSortValues(x, y)
        return view.sort!.dir === "asc" ? c : -c
      })
    : filtered
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const current = Math.min(page, pages - 1)
  const pageRows =
    view.layout === "board"
      ? sorted
      : sorted.slice(current * pageSize, (current + 1) * pageSize)

  // Groups.
  const groupDef = view.groupBy ? defs.get(view.groupBy) : undefined
  const groupOptions = (
    def: PropertyDef
  ): { value: string; label: string }[] => {
    if (def.type === "user")
      return users.map((u) => ({ value: u.id, label: u.name }))
    if (def.type === "checkbox")
      return [
        { value: "true", label: labels.yes },
        { value: "false", label: labels.no },
      ]
    if (def.type === "relation")
      return relations.map((r) => ({ value: r.id, label: r.label }))
    if (def.type === "rating")
      return Array.from({ length: (def.max ?? 5) + 1 }, (_, i) => ({
        value: String((def.max ?? 5) - i),
        label: "★".repeat((def.max ?? 5) - i) || "–",
      }))
    return (def.options ?? []).map((o) => ({ value: o.value, label: o.label }))
  }
  const groupKey = (def: PropertyDef, row: RecordRow) => {
    const v = row.values[def.key]
    if (def.type === "checkbox") return v ? "true" : "false"
    return v === undefined || v === null || v === "" ? "" : String(v)
  }
  const grouped: { key: string; label: string; rows: RecordRow[] }[] = groupDef
    ? [
        ...groupOptions(groupDef).map((o) => ({
          key: o.value,
          label: o.label,
          rows: pageRows.filter((r) => groupKey(groupDef, r) === o.value),
        })),
        {
          key: "",
          label: labels.none,
          rows: pageRows.filter((r) => groupKey(groupDef, r) === ""),
        },
      ].filter((g) => g.rows.length)
    : [{ key: "_all", label: "", rows: pageRows }]

  const pageIds = pageRows.map((r) => r.id)
  const allSelected =
    pageIds.length > 0 && pageIds.every((id) => selected.has(id))
  const ids = [...selected]

  function toggle(id: string) {
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function commit(id: string, key: string, value: unknown) {
    onCellChange?.(id, key, value)
    setEditing(null)
  }

  const name = (row: RecordRow) => String(row.values[primaryKey] ?? "")
  const pad = density === "compact" ? "py-1" : "py-2"

  const cell = (row: RecordRow, def: PropertyDef) => {
    const v = row.values[def.key]
    const isEditing = editing?.id === row.id && editing.key === def.key
    const editable = !!onCellChange && !def.readOnly && !NO_INLINE.has(def.type)
    if (def.type === "checkbox") {
      return (
        <Checkbox
          checked={!!v}
          disabled={!editable}
          aria-label={fill(labels.edit, { label: def.label, name: name(row) })}
          onCheckedChange={(c) => onCellChange?.(row.id, def.key, c)}
        />
      )
    }
    if (isEditing) {
      return (
        <CellEditor
          def={def}
          value={v}
          users={users}
          label={fill(labels.edit, { label: def.label, name: name(row) })}
          onCommit={(next) => commit(row.id, def.key, next)}
          onCancel={() => setEditing(null)}
        />
      )
    }
    let shown: React.ReactNode = formatPropertyValue(def, v, fmt)
    if (def.type === "user" && v) {
      const u = byId(users, String(v))
      if (u)
        shown = (
          <span className="inline-flex items-center gap-1.5">
            <UserAvatar
              name={u.name}
              email={u.email}
              className="size-5 rounded-full *:rounded-full *:text-[0.55rem]"
            />
            <span className="truncate">{u.name}</span>
          </span>
        )
    }
    if (def.type === "select" && v) {
      const o = def.options?.find((x) => x.value === v)
      shown = (
        <span
          className={cn(
            "inline-flex h-5 items-center rounded-full px-2 text-xs font-medium",
            o?.tone ?? "bg-muted"
          )}
        >
          {o?.label ?? String(v)}
        </span>
      )
    }
    if (def.type === "multi-select" && Array.isArray(v)) {
      shown = (
        <span className="flex gap-1">
          {(v as string[]).map((x) => (
            <span
              key={x}
              className="inline-flex h-5 items-center rounded-md border px-1.5 text-xs"
            >
              {def.options?.find((o) => o.value === x)?.label ?? x}
            </span>
          ))}
        </span>
      )
    }
    return (
      <div
        className={cn(
          "flex min-h-6 items-center truncate",
          editable && "cursor-text"
        )}
        onDoubleClick={
          editable ? () => setEditing({ id: row.id, key: def.key }) : undefined
        }
      >
        {shown || <span className="text-muted-foreground/50">—</span>}
      </div>
    )
  }

  const primaryCell = (row: RecordRow) => (
    <div className="flex min-w-0 items-center gap-2">
      <RecordAvatar
        type={objectType}
        name={name(row)}
        email={emailKey ? String(row.values[emailKey] ?? "") : undefined}
        size={density === "compact" ? "xs" : "sm"}
      />
      <div className="min-w-0">
        {onOpen ? (
          <button
            type="button"
            className="block max-w-full truncate text-left font-medium hover:underline"
            onClick={() => onOpen(row.id)}
          >
            {name(row)}
          </button>
        ) : (
          <span className="block truncate font-medium">{name(row)}</span>
        )}
        {subtitleKey && density === "default" && (
          <span className="block truncate text-xs text-muted-foreground">
            {formatPropertyValue(
              defs.get(subtitleKey)!,
              row.values[subtitleKey],
              fmt
            )}
          </span>
        )}
      </div>
    </div>
  )

  const boardDef =
    defs.get(view.boardBy ?? "") ?? properties.find((p) => p.type === "select")

  return (
    <section
      data-slot="crm-record-table"
      className={cn("@container flex min-w-0 flex-col gap-3", className)}
    >
      {/* Saved views: a select on narrow widths, tabs from @lg. */}
      <div className="flex flex-wrap items-center gap-1 pb-1 shadow-[inset_0_-1px_0_var(--color-border)] @lg:flex-nowrap @lg:pb-0">
        <NativeSelect
          size="sm"
          aria-label={labels.views}
          value={saved.id}
          onChange={(e) => switchView(e.currentTarget.value)}
          className="min-w-0 flex-1 @lg:hidden"
        >
          {views.map((v) => (
            <NativeSelectOption key={v.id} value={v.id}>
              {`${v.name}${v.id === saved.id && dirty ? " •" : ""}`}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <UnderlineTabs
          value={saved.id}
          onValueChange={switchView}
          className="hidden min-w-0 @lg:flex"
        >
          <UnderlineTabsList aria-label={labels.views}>
            {views.map((v) => (
              <UnderlineTabsTrigger key={v.id} value={v.id}>
                {v.layout === "board" ? (
                  <KanbanIcon className="size-3.5" />
                ) : v.layout === "list" ? (
                  <ListIcon className="size-3.5" />
                ) : (
                  <Rows3Icon className="size-3.5" />
                )}
                {v.name}
                {v.id === saved.id && dirty && (
                  <span
                    aria-hidden
                    className="size-1.5 rounded-full bg-warning"
                  />
                )}
              </UnderlineTabsTrigger>
            ))}
          </UnderlineTabsList>
        </UnderlineTabs>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={labels.newView}
          title={labels.newView}
          onClick={() => {
            const v: SavedView = {
              ...view,
              id: nextViewId(),
              name: fill(labels.untitled, { n: views.length + 1 }),
              locked: false,
            }
            saveViews([...views, v])
            setViewId(v.id)
            setDraft(v)
          }}
        >
          <PlusIcon />
        </Button>
        {!saved.locked && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`${saved.name}: ${labels.rename}`}
                />
              }
            >
              <ChevronDownIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem
                onClick={() => {
                  const n = window.prompt(labels.rename, saved.name)?.trim()
                  if (n) {
                    saveViews(
                      views.map((v) =>
                        v.id === saved.id ? { ...v, name: n } : v
                      )
                    )
                    setDraft({ ...view, name: n })
                  }
                }}
              >
                <PencilIcon />
                {labels.rename}
              </DropdownMenuItem>
              {views.length > 1 && (
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => {
                    const rest = views.filter((v) => v.id !== saved.id)
                    saveViews(rest)
                    switchView(rest[0]!.id)
                  }}
                >
                  <Trash2Icon />
                  {labels.deleteView}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {dirty && (
          <div className="ml-auto flex shrink-0 gap-1 @lg:pb-1">
            <Button variant="ghost" size="sm" onClick={() => setDraft(saved)}>
              {labels.reset}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const v = {
                  ...view,
                  id: nextViewId(),
                  name: fill(labels.untitled, { n: views.length + 1 }),
                  locked: false,
                }
                saveViews([...views, v])
                setViewId(v.id)
                setDraft(v)
              }}
            >
              {labels.saveAs}
            </Button>
            {!saved.locked && (
              <Button
                size="sm"
                onClick={() =>
                  saveViews(views.map((v) => (v.id === saved.id ? view : v)))
                }
              >
                {labels.save}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Toolbar. */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-48 flex-1 sm:max-w-72">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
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
        <Popover>
          <PopoverTrigger
            render={
              <Button variant="outline" size="sm" aria-label={labels.filter} />
            }
          >
            <ListFilterIcon />
            {filterSize(view.filter)
              ? fill(labels.filterCount, { count: filterSize(view.filter) })
              : labels.filter}
          </PopoverTrigger>
          <PopoverContent
            align="start"
            className="w-[min(40rem,calc(100vw-2rem))]"
          >
            <CrmFilterBuilder
              bare
              properties={properties}
              value={view.filter}
              onChange={(filter) => patch({ filter })}
              users={users}
              relations={relations}
            />
          </PopoverContent>
        </Popover>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
            <ArrowUpDownIcon />
            {view.sort
              ? `${defs.get(view.sort.key)?.label} ${view.sort.dir === "asc" ? "↑" : "↓"}`
              : labels.sort}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-h-80 min-w-52">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{labels.sortBy}</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => patch({ sort: undefined })}>
                {labels.noSort}
              </DropdownMenuItem>
              {properties.map((p) => (
                <DropdownMenuItem
                  key={p.key}
                  onClick={() =>
                    patch({
                      sort: {
                        key: p.key,
                        dir:
                          view.sort?.key === p.key && view.sort.dir === "asc"
                            ? "desc"
                            : "asc",
                      },
                    })
                  }
                >
                  {p.label}
                  {view.sort?.key === p.key &&
                    (view.sort.dir === "asc" ? (
                      <ArrowUpIcon className="ml-auto" />
                    ) : (
                      <ArrowDownIcon className="ml-auto" />
                    ))}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        {view.layout !== "board" && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" />}
            >
              <Rows3Icon />
              {groupDef
                ? `${labels.groupBy}: ${groupDef.label}`
                : labels.groupBy}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-48">
              <DropdownMenuGroup>
                <DropdownMenuLabel>{labels.groupBy}</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => patch({ groupBy: undefined })}>
                  {labels.noGroup}
                </DropdownMenuItem>
                {properties
                  .filter((p) => GROUPABLE.has(p.type))
                  .map((p) => (
                    <DropdownMenuItem
                      key={p.key}
                      onClick={() => patch({ groupBy: p.key })}
                    >
                      {p.label}
                      {view.groupBy === p.key && (
                        <CheckIcon className="ml-auto" />
                      )}
                    </DropdownMenuItem>
                  ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {view.layout === "board" && (
          <NativeSelect
            size="sm"
            aria-label={labels.boardBy}
            value={boardDef?.key}
            onChange={(e) => patch({ boardBy: e.target.value })}
          >
            {properties
              .filter((p) => p.type === "select" || p.type === "user")
              .map((p) => (
                <NativeSelectOption key={p.key} value={p.key}>
                  {labels.boardBy}: {p.label}
                </NativeSelectOption>
              ))}
          </NativeSelect>
        )}
        <ColumnPicker
          properties={properties.filter((p) => p.key !== primaryKey)}
          columns={columns}
          onChange={(cols) => patch({ columns: cols })}
          labels={labels}
        />
        <div
          role="radiogroup"
          aria-label={labels.layout}
          className="ml-auto flex rounded-lg border p-0.5"
        >
          {(["table", "board", "list"] as const).map((l) => {
            const Icon =
              l === "table" ? Rows3Icon : l === "board" ? KanbanIcon : ListIcon
            return (
              <button
                key={l}
                type="button"
                role="radio"
                aria-checked={view.layout === l}
                aria-label={labels.layouts[l]}
                title={labels.layouts[l]}
                onClick={() => patch({ layout: l })}
                className={cn(
                  "inline-flex size-7 items-center justify-center rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4",
                  view.layout === l
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon />
              </button>
            )
          })}
        </div>
        {onCreate && (
          <Button size="sm" onClick={onCreate}>
            <PlusIcon />
            {labels.create}
          </Button>
        )}
      </div>

      {/* Active filters as chips. */}
      {filterSize(view.filter) > 0 && (
        <ul
          className="flex flex-wrap items-center gap-1.5"
          aria-label={labels.filter}
        >
          {view.filter.groups.flatMap((g, gi) =>
            g.conditions.map((c, ci) => (
              <li
                key={c.id}
                className="inline-flex h-6 items-center gap-1 rounded-full bg-primary/10 pr-1 pl-2.5 text-xs text-primary"
              >
                {(gi > 0 || ci > 0) && (
                  <span className="font-semibold uppercase opacity-70">
                    {ci > 0 ? g.conjunction : view.filter.conjunction}
                  </span>
                )}
                {describeCondition(c, properties, { users })}
                <button
                  type="button"
                  aria-label={`${labels.clearSelection}: ${describeCondition(c, properties, { users })}`}
                  className="rounded-full p-0.5 hover:bg-primary/20"
                  onClick={() =>
                    patch({
                      filter: {
                        ...view.filter,
                        groups: view.filter.groups
                          .map((x) =>
                            x.id === g.id
                              ? {
                                  ...x,
                                  conditions: x.conditions.filter(
                                    (y) => y.id !== c.id
                                  ),
                                }
                              : x
                          )
                          .filter((x) => x.conditions.length),
                      },
                    })
                  }
                >
                  <XIcon className="size-3" />
                </button>
              </li>
            ))
          )}
          <li className="text-xs text-muted-foreground">
            {fill(labels.count, { count: sorted.length })}
          </li>
        </ul>
      )}

      {/* Bulk actions. */}
      {selected.size > 0 && (
        <div
          className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/50 px-3 py-1.5 text-sm"
          role="toolbar"
          aria-label={fill(labels.selected, { count: selected.size })}
        >
          <span className="font-medium">
            {fill(labels.selected, { count: selected.size })}
          </span>
          {onBulkChange && (
            <Button
              size="xs"
              variant="outline"
              onClick={() => setBulkOpen(true)}
            >
              <PencilIcon />
              {labels.bulkEdit}
            </Button>
          )}
          {onBulkChange && defs.get(ownerKey) && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button size="xs" variant="outline" />}
              >
                <UserCheckIcon />
                {labels.assign}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="min-w-48">
                {users.map((u) => (
                  <DropdownMenuItem
                    key={u.id}
                    onClick={() => {
                      onBulkChange(ids, ownerKey, u.id)
                      setSelected(new Set())
                    }}
                  >
                    <UserAvatar
                      name={u.name}
                      email={u.email}
                      className="size-5 rounded-full *:rounded-full *:text-[0.55rem]"
                    />
                    {u.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {onDelete && (
            <Button
              size="xs"
              variant="destructive"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2Icon />
              {labels.delete}
            </Button>
          )}
          <Button
            size="xs"
            variant="ghost"
            className="ml-auto"
            onClick={() => setSelected(new Set())}
          >
            {labels.clearSelection}
          </Button>
        </div>
      )}

      {/* Content. */}
      {sorted.length === 0 ? (
        <p className="rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">
          {rows.length ? labels.emptyFiltered : labels.empty}
        </p>
      ) : view.layout === "table" ? (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full border-separate border-spacing-0 text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-20 w-10 border-b bg-card px-3 py-2"
                >
                  <Checkbox
                    checked={allSelected}
                    aria-label={labels.selectAll}
                    onCheckedChange={(c) =>
                      setSelected((s) => {
                        const next = new Set(s)
                        for (const id of pageIds) {
                          if (c) next.add(id)
                          else next.delete(id)
                        }
                        return next
                      })
                    }
                  />
                </th>
                {[primary, ...columns.map((k) => defs.get(k)!)].map(
                  (def, i) => {
                    const sortedBy =
                      view.sort?.key === def.key ? view.sort.dir : undefined
                    return (
                      <th
                        key={def.key}
                        scope="col"
                        aria-sort={
                          sortedBy === "asc"
                            ? "ascending"
                            : sortedBy === "desc"
                              ? "descending"
                              : undefined
                        }
                        className={cn(
                          "border-b bg-card px-2 py-2 text-left font-medium whitespace-nowrap",
                          i === 0 &&
                            "sticky left-10 z-20 min-w-40 @xl:min-w-56",
                          (def.type === "number" || def.type === "currency") &&
                            "text-right"
                        )}
                      >
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 rounded hover:text-foreground"
                          onClick={() =>
                            patch({
                              sort: {
                                key: def.key,
                                dir: sortedBy === "asc" ? "desc" : "asc",
                              },
                            })
                          }
                        >
                          {def.label}
                          {sortedBy === "asc" ? (
                            <ArrowUpIcon className="size-3" />
                          ) : sortedBy === "desc" ? (
                            <ArrowDownIcon className="size-3" />
                          ) : null}
                        </button>
                      </th>
                    )
                  }
                )}
              </tr>
            </thead>
            {grouped.map((group) => {
              const isCollapsed = collapsed.has(group.key)
              const sums = columns
                .map((k) => defs.get(k)!)
                .filter((d) => d.type === "currency")
                .map((d) => ({
                  d,
                  sum: group.rows.reduce(
                    (s, r) => s + (Number(r.values[d.key]) || 0),
                    0
                  ),
                }))
              return (
                <tbody key={group.key}>
                  {groupDef && (
                    <tr>
                      <th
                        colSpan={columns.length + 2}
                        scope="rowgroup"
                        className="border-b bg-muted/50 px-3 py-1.5 text-left"
                      >
                        <button
                          type="button"
                          aria-expanded={!isCollapsed}
                          onClick={() =>
                            setCollapsed((s) => {
                              const next = new Set(s)
                              if (next.has(group.key)) next.delete(group.key)
                              else next.add(group.key)
                              return next
                            })
                          }
                          className="inline-flex items-center gap-1.5 text-sm font-semibold"
                        >
                          <ChevronRightIcon
                            className={cn(
                              "size-4 transition-transform",
                              !isCollapsed && "rotate-90"
                            )}
                          />
                          {group.label}
                          <span className="rounded-full bg-background px-1.5 text-xs font-normal text-muted-foreground tabular-nums">
                            {group.rows.length}
                          </span>
                        </button>
                        {sums.map(({ d, sum }) => (
                          <span
                            key={d.key}
                            className="ml-4 text-xs font-normal text-muted-foreground tabular-nums"
                          >
                            {d.label}: {formatMoney(sum, { locale, currency })}
                          </span>
                        ))}
                      </th>
                    </tr>
                  )}
                  {!isCollapsed &&
                    group.rows.map((row) => (
                      <tr
                        key={row.id}
                        data-selected={selected.has(row.id) || undefined}
                        className="group/row hover:bg-muted/40 data-selected:bg-primary/5"
                      >
                        <td
                          className={cn(
                            "sticky left-0 z-10 border-b bg-card px-3 group-hover/row:bg-muted",
                            pad
                          )}
                        >
                          <Checkbox
                            checked={selected.has(row.id)}
                            aria-label={fill(labels.select, {
                              name: name(row),
                            })}
                            onCheckedChange={() => toggle(row.id)}
                          />
                        </td>
                        <th
                          scope="row"
                          className={cn(
                            "sticky left-10 z-10 max-w-44 border-b bg-card px-2 text-left font-normal group-hover/row:bg-muted @xl:max-w-72",
                            pad
                          )}
                        >
                          {primaryCell(row)}
                        </th>
                        {columns.map((k) => {
                          const def = defs.get(k)!
                          const editable =
                            !!onCellChange &&
                            !def.readOnly &&
                            !NO_INLINE.has(def.type) &&
                            def.type !== "checkbox"
                          return (
                            <td
                              key={k}
                              tabIndex={editable ? 0 : undefined}
                              onKeyDown={
                                editable
                                  ? (e) => {
                                      if (e.target !== e.currentTarget) return
                                      if (e.key === "Enter" || e.key === "F2") {
                                        e.preventDefault()
                                        setEditing({ id: row.id, key: k })
                                      }
                                    }
                                  : undefined
                              }
                              className={cn(
                                "max-w-64 border-b px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset",
                                pad,
                                (def.type === "number" ||
                                  def.type === "currency") &&
                                  "text-right tabular-nums [&>div]:justify-end"
                              )}
                            >
                              {cell(row, def)}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                </tbody>
              )
            })}
          </table>
        </div>
      ) : view.layout === "list" ? (
        <ul className="divide-y rounded-xl border bg-card">
          {pageRows.map((row) => (
            <li
              key={row.id}
              className={cn("flex items-center gap-3 px-3", pad)}
            >
              <Checkbox
                checked={selected.has(row.id)}
                aria-label={fill(labels.select, { name: name(row) })}
                onCheckedChange={() => toggle(row.id)}
              />
              <div className="min-w-0 flex-1">{primaryCell(row)}</div>
              <div className="hidden gap-4 text-sm text-muted-foreground sm:flex">
                {columns.slice(0, 3).map((k) => (
                  <span key={k} className="max-w-40 truncate">
                    {formatPropertyValue(defs.get(k)!, row.values[k], fmt)}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      ) : boardDef ? (
        <RecordBoard
          rows={pageRows}
          def={boardDef}
          options={groupOptions(boardDef)}
          cardColumns={columns.slice(0, 3).map((k) => defs.get(k)!)}
          primaryCell={primaryCell}
          name={name}
          fmt={fmt}
          labels={labels}
          onMove={
            onCellChange
              ? (row, value, label) => {
                  onCellChange(row.id, boardDef.key, value || null)
                  setAnnouncement(
                    fill(labels.moved, { name: name(row), value: label })
                  )
                }
              : undefined
          }
        />
      ) : null}

      {view.layout !== "board" && sorted.length > pageSize && (
        <nav
          className="flex items-center justify-end gap-2 text-sm text-muted-foreground"
          aria-label={labels.range}
        >
          <span className="tabular-nums">
            {fill(labels.range, {
              from: current * pageSize + 1,
              to: Math.min(sorted.length, (current + 1) * pageSize),
              total: sorted.length,
            })}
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
        </nav>
      )}

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      {onBulkChange && (
        <BulkEditDialog
          open={bulkOpen}
          onOpenChange={setBulkOpen}
          count={selected.size}
          properties={properties.filter(
            (p) => !p.readOnly && p.key !== primaryKey && p.type !== "relation"
          )}
          users={users}
          labels={labels}
          onApply={(key, value) => {
            onBulkChange(ids, key, value)
            setBulkOpen(false)
            setSelected(new Set())
          }}
        />
      )}
      {onDelete && (
        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>
                {fill(labels.deleteDialog.title, { count: selected.size })}
              </DialogTitle>
              <DialogDescription>
                {labels.deleteDialog.description}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                {labels.deleteDialog.cancel}
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  onDelete(ids)
                  setSelected(new Set())
                  setDeleteOpen(false)
                }}
              >
                {labels.deleteDialog.confirm}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </section>
  )
}

/** Focuses (and selects) an editor's field when it mounts. */
function focusField(el: HTMLElement | null) {
  const field = el?.matches("input, select")
    ? el
    : el?.querySelector<HTMLElement>("input, select, button")
  field?.focus()
  if (field instanceof HTMLInputElement) field.select()
}

function CellEditor({
  def,
  value,
  users,
  label,
  onCommit,
  onCancel,
}: {
  def: PropertyDef
  value: unknown
  users: CrmUser[]
  label: string
  onCommit: (value: unknown) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = React.useState(
    value === undefined || value === null ? "" : value
  )
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault()
      onCancel()
    }
    if (e.key === "Enter") {
      e.preventDefault()
      onCommit(draft === "" ? null : draft)
    }
  }
  if (def.type === "select" || def.type === "user" || def.type === "rating") {
    const options =
      def.type === "user"
        ? users.map((u) => ({ value: u.id, label: u.name }))
        : def.type === "rating"
          ? Array.from({ length: (def.max ?? 5) + 1 }, (_, i) => ({
              value: String(i),
              label: "★".repeat(i) || "–",
            }))
          : (def.options ?? [])
    return (
      <NativeSelect
        ref={focusField}
        size="sm"
        aria-label={label}
        value={String(draft)}
        onChange={(e) =>
          onCommit(
            def.type === "rating"
              ? Number(e.target.value)
              : e.target.value || null
          )
        }
        onKeyDown={(e) => e.key === "Escape" && onCancel()}
        onBlur={onCancel}
      >
        <NativeSelectOption value="">—</NativeSelectOption>
        {options.map((o) => (
          <NativeSelectOption key={o.value} value={o.value}>
            {o.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    )
  }
  if (def.type === "multi-select") {
    return (
      <div
        className="flex items-center gap-1"
        onKeyDown={(e) => e.key === "Escape" && onCancel()}
      >
        <MultiSelect
          aria-label={label}
          size="sm"
          options={(def.options ?? []).map((o) => ({
            value: o.value,
            label: o.label,
          }))}
          value={Array.isArray(draft) ? (draft as string[]) : []}
          onValueChange={(v) => setDraft(v)}
          maxVisible={2}
          className="min-w-40"
        />
        <Button
          size="icon-xs"
          aria-label={label}
          onClick={() => onCommit(draft)}
        >
          <CheckIcon />
        </Button>
      </div>
    )
  }
  const numeric = def.type === "number" || def.type === "currency"
  return (
    <Input
      ref={focusField}
      aria-label={label}
      type={
        def.type === "date"
          ? "date"
          : numeric
            ? "number"
            : def.type === "email"
              ? "email"
              : "text"
      }
      value={String(draft)}
      onChange={(e) =>
        setDraft(
          numeric && e.target.value !== ""
            ? Number(e.target.value)
            : e.target.value
        )
      }
      onKeyDown={keys}
      onBlur={() => onCommit(draft === "" ? null : draft)}
      className={cn("h-7 min-w-32", numeric && "text-right")}
    />
  )
}

function ColumnPicker({
  properties,
  columns,
  onChange,
  labels,
}: {
  properties: PropertyDef[]
  columns: string[]
  onChange: (columns: string[]) => void
  labels: CrmRecordTableLabels
}) {
  const ordered = [
    ...columns
      .map((k) => properties.find((p) => p.key === k))
      .filter((p): p is PropertyDef => !!p),
    ...properties.filter((p) => !columns.includes(p.key)),
  ]
  function move(key: string, delta: number) {
    const i = columns.indexOf(key)
    const j = i + delta
    if (i < 0 || j < 0 || j >= columns.length) return
    const next = [...columns]
    ;[next[i], next[j]] = [next[j]!, next[i]!]
    onChange(next)
  }
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <Columns3Icon />
        {labels.columns}
      </PopoverTrigger>
      <PopoverContent align="start" className="max-h-96 w-64 overflow-y-auto">
        <p className="text-xs font-semibold text-muted-foreground">
          {labels.columns}
        </p>
        <ul className="flex flex-col">
          {ordered.map((p) => {
            const on = columns.includes(p.key)
            return (
              <li
                key={p.key}
                className="flex items-center gap-2 rounded-md px-1 py-0.5 hover:bg-muted"
              >
                <label className="flex flex-1 items-center gap-2 text-sm">
                  <Checkbox
                    checked={on}
                    onCheckedChange={(c) =>
                      onChange(
                        c
                          ? [...columns, p.key]
                          : columns.filter((k) => k !== p.key)
                      )
                    }
                  />
                  {p.label}
                </label>
                {on && (
                  <>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label={fill(labels.moveUp, { label: p.label })}
                      onClick={() => move(p.key, -1)}
                    >
                      <ChevronUpIcon />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label={fill(labels.moveDown, { label: p.label })}
                      onClick={() => move(p.key, 1)}
                    >
                      <ChevronDownIcon />
                    </Button>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

function RecordBoard({
  rows,
  def,
  options,
  cardColumns,
  primaryCell,
  name,
  fmt,
  labels,
  onMove,
}: {
  rows: RecordRow[]
  def: PropertyDef
  options: { value: string; label: string }[]
  cardColumns: PropertyDef[]
  primaryCell: (row: RecordRow) => React.ReactNode
  name: (row: RecordRow) => string
  fmt: Parameters<typeof formatPropertyValue>[2]
  labels: CrmRecordTableLabels
  onMove?: (row: RecordRow, value: string, label: string) => void
}) {
  const [dragged, setDragged] = React.useState<string | null>(null)
  const [over, setOver] = React.useState<string | null>(null)
  const [limit, setLimit] = React.useState<Record<string, number>>({})
  const lanes = [...options, { value: "", label: labels.none }]
  return (
    <div className="flex snap-x snap-mandatory [scrollbar-width:thin] gap-3 overflow-x-auto pb-2 @2xl:snap-none">
      {lanes.map((lane) => {
        const list = rows.filter(
          (r) => String(r.values[def.key] ?? "") === lane.value
        )
        if (lane.value === "" && list.length === 0) return null
        const max = limit[lane.value] ?? 30
        return (
          <section
            key={lane.value || "_none"}
            aria-label={lane.label}
            onDragOver={(e) => {
              if (!dragged) return
              e.preventDefault()
              if (over !== lane.value) setOver(lane.value)
            }}
            onDrop={(e) => {
              e.preventDefault()
              const row = rows.find((r) => r.id === dragged)
              if (row && String(row.values[def.key] ?? "") !== lane.value)
                onMove?.(row, lane.value, lane.label)
              setDragged(null)
              setOver(null)
            }}
            className={cn(
              "flex w-[min(18rem,85cqw)] shrink-0 snap-start flex-col rounded-xl bg-muted/50 p-2",
              over === lane.value && "bg-primary/10 ring-2 ring-primary/40"
            )}
          >
            <h3 className="flex items-center gap-2 px-1 pb-2 text-sm font-semibold">
              {lane.label}
              <span className="text-xs font-normal text-muted-foreground tabular-nums">
                {list.length}
              </span>
            </h3>
            <ol className="flex min-h-16 flex-col gap-1.5">
              {list.slice(0, max).map((row) => (
                <li
                  key={row.id}
                  draggable={!!onMove}
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = "move"
                    e.dataTransfer.setData("text/plain", name(row))
                    setDragged(row.id)
                  }}
                  onDragEnd={() => {
                    setDragged(null)
                    setOver(null)
                  }}
                  className={cn(
                    "group/card relative rounded-lg border bg-card p-2.5 shadow-xs",
                    onMove && "cursor-grab",
                    dragged === row.id && "opacity-40"
                  )}
                >
                  {primaryCell(row)}
                  <dl className="mt-1.5 flex flex-col gap-0.5 text-xs">
                    {cardColumns.map((c) => (
                      <div key={c.key} className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">{c.label}</dt>
                        <dd className="truncate">
                          {formatPropertyValue(c, row.values[c.key], fmt) ||
                            "—"}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {onMove && (
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label={fill(labels.moveTo, {
                              name: name(row),
                            })}
                            className="absolute top-2 right-2 bg-card opacity-0 group-hover/card:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100"
                          />
                        }
                      >
                        <ArrowUpDownIcon className="rotate-90" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="min-w-40">
                        <DropdownMenuGroup>
                          <DropdownMenuLabel>
                            {fill(labels.moveTo, { name: name(row) })}
                          </DropdownMenuLabel>
                          {options
                            .filter((o) => o.value !== lane.value)
                            .map((o) => (
                              <DropdownMenuItem
                                key={o.value}
                                onClick={() => onMove(row, o.value, o.label)}
                              >
                                {o.label}
                              </DropdownMenuItem>
                            ))}
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </li>
              ))}
            </ol>
            {list.length > max && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-1"
                onClick={() =>
                  setLimit((l) => ({ ...l, [lane.value]: max + 30 }))
                }
              >
                {fill(labels.more, { count: list.length - max })}
              </Button>
            )}
          </section>
        )
      })}
    </div>
  )
}

function BulkEditDialog({
  open,
  onOpenChange,
  count,
  properties,
  users,
  labels,
  onApply,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  count: number
  properties: PropertyDef[]
  users: CrmUser[]
  labels: CrmRecordTableLabels
  onApply: (key: string, value: unknown) => void
}) {
  const [key, setKey] = React.useState(properties[0]?.key ?? "")
  const [value, setValue] = React.useState<string>("")
  const def = properties.find((p) => p.key === key)
  const t = labels.bulkDialog
  const options =
    def?.type === "user"
      ? users.map((u) => ({ value: u.id, label: u.name }))
      : def?.type === "checkbox"
        ? [
            { value: "true", label: labels.yes },
            { value: "false", label: labels.no },
          ]
        : def?.options
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!def) return
            const v =
              def.type === "checkbox"
                ? value === "true"
                : def.type === "number" ||
                    def.type === "currency" ||
                    def.type === "rating"
                  ? Number(value)
                  : def.type === "multi-select"
                    ? [value]
                    : value || null
            onApply(key, v)
          }}
        >
          <DialogHeader>
            <DialogTitle>{fill(t.title, { count })}</DialogTitle>
            <DialogDescription>{t.description}</DialogDescription>
          </DialogHeader>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t.property}
            <NativeSelect
              value={key}
              onChange={(e) => {
                setKey(e.target.value)
                setValue("")
              }}
            >
              {properties.map((p) => (
                <NativeSelectOption key={p.key} value={p.key}>
                  {p.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t.value}
            {options ? (
              <NativeSelect
                value={value}
                onChange={(e) => setValue(e.target.value)}
              >
                <NativeSelectOption value="">—</NativeSelectOption>
                {options.map((o) => (
                  <NativeSelectOption key={o.value} value={o.value}>
                    {o.label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            ) : (
              <Input
                type={
                  def?.type === "date"
                    ? "date"
                    : def?.type === "number" || def?.type === "currency"
                      ? "number"
                      : "text"
                }
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            )}
          </label>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t.cancel}
            </Button>
            <Button type="submit">{t.apply}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
