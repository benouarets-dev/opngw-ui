"use client"

import { ArrowLeftIcon, SearchIcon } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** An entry of the master list. */
export interface MasterItem {
  id: string
  title: React.ReactNode
  /** Plain text used by the filter; defaults to `title` when it is a string. */
  text?: string
  subtitle?: React.ReactNode
  /** On the right: a time, a badge, a count. */
  meta?: React.ReactNode
  /** Left of the title: an avatar, an icon, a status dot. */
  leading?: React.ReactNode
}

/** The texts of the master-detail layout. */
export interface MasterDetailLabels {
  /** Accessible name of the list. */
  list: string
  /** Placeholder and name of the filter box. */
  search: string
  /** The back button on phones. */
  back: string
  /** When the filter matches nothing. */
  empty: string
  /** The detail pane without a selection. */
  noSelection: string
  /** Announced while `loading`. */
  loading: string
}

export const MASTER_DETAIL_LABELS: MasterDetailLabels = {
  list: "Items",
  search: "Filter",
  back: "Back",
  empty: "Nothing matches the filter.",
  noSelection: "Select an item to see its details.",
  loading: "Loading…",
}

/**
 * A master-detail layout: a list on the left (with a filter box and ↑ ↓ to move the selection),
 * the selected item's detail on the right. On phones it shows one at a time: the list, then the
 * detail with a back button. Selection is controlled (`selected`, `onSelect`) or internal; the
 * detail comes from `renderDetail(id)`. `listWidth` sets the list column; `header` and `footer`
 * slot into the list column (a "New" button, a pager).
 */
export function MasterDetail({
  items,
  renderDetail,
  selected: selectedProp,
  defaultSelected = null,
  onSelect,
  searchable = true,
  listWidth = "20rem",
  header,
  footer,
  emptyDetail,
  emptyList,
  loading = false,
  labels: custom,
  className,
}: {
  /** The entries of the list. */
  items: MasterItem[]
  /** The detail of the selected entry. */
  renderDetail: (id: string) => React.ReactNode
  /** Controlled selection; `null` for none. */
  selected?: string | null
  defaultSelected?: string | null
  onSelect?: (id: string | null) => void
  /** Show the filter box. */
  searchable?: boolean
  /** Width of the list column from `md` up. */
  listWidth?: string
  /** Above the list, e.g. a "New" button. */
  header?: React.ReactNode
  /** Under the list, e.g. a pager. */
  footer?: React.ReactNode
  /** Shown on large screens when nothing is selected. */
  emptyDetail?: React.ReactNode
  /** Shown in the list when `items` is empty (e.g. an `EmptyState size="sm"`). */
  emptyList?: React.ReactNode
  /** Skeleton rows instead of the list while data loads. */
  loading?: boolean
  /** Texts; see `MASTER_DETAIL_LABELS`. */
  labels?: Partial<MasterDetailLabels>
  className?: string
}) {
  const labels = { ...MASTER_DETAIL_LABELS, ...custom }
  const [selectedState, setSelectedState] = React.useState(defaultSelected)
  const selected = selectedProp !== undefined ? selectedProp : selectedState
  const [query, setQuery] = React.useState("")
  const select = (id: string | null) => {
    setSelectedState(id)
    onSelect?.(id)
  }
  const q = query.trim().toLowerCase()
  const shown = q
    ? items.filter((i) =>
        (i.text ?? (typeof i.title === "string" ? i.title : ""))
          .toLowerCase()
          .includes(q)
      )
    : items
  const listId = React.useId()
  const list = React.useRef<HTMLUListElement>(null)
  const move = (to: number) => {
    const item = shown[Math.max(0, Math.min(shown.length - 1, to))]
    if (item) {
      select(item.id)
      document
        .getElementById(`${listId}-${item.id}`)
        ?.scrollIntoView({ block: "nearest" })
    }
  }
  return (
    <div
      data-slot="master-detail"
      data-selected={selected ? "true" : undefined}
      className={cn(
        "grid min-h-0 overflow-hidden rounded-xl border md:grid-cols-[var(--list)_1fr]",
        className
      )}
      style={{ "--list": listWidth } as React.CSSProperties}
    >
      <div
        className={cn(
          "flex min-h-0 flex-col border-r",
          selected && "max-md:hidden"
        )}
      >
        {(header || searchable) && (
          <div className="flex flex-col gap-2 border-b p-2">
            {header}
            {searchable && (
              <div className="relative">
                <SearchIcon
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={labels.search}
                  aria-label={labels.search}
                  aria-controls={listId}
                  className="h-8 pl-8"
                />
              </div>
            )}
          </div>
        )}
        <ul
          ref={list}
          id={listId}
          role="listbox"
          aria-label={labels.list}
          aria-busy={loading || undefined}
          tabIndex={0}
          aria-activedescendant={
            selected && shown.some((x) => x.id === selected)
              ? `${listId}-${selected}`
              : undefined
          }
          onKeyDown={(event) => {
            const i = shown.findIndex((x) => x.id === selected)
            if (event.key === "ArrowDown") move(i + 1)
            else if (event.key === "ArrowUp") move(i < 0 ? 0 : i - 1)
            else if (event.key === "Home") move(0)
            else if (event.key === "End") move(shown.length - 1)
            else return
            event.preventDefault()
          }}
          className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          {loading ? (
            <li role="presentation" className="flex flex-col gap-1">
              <span className="sr-only">{labels.loading}</span>
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} className="flex flex-col gap-1.5 px-2.5 py-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </span>
              ))}
            </li>
          ) : items.length === 0 && emptyList ? (
            <li role="presentation" className="p-2">
              {emptyList}
            </li>
          ) : shown.length === 0 ? (
            <li
              role="presentation"
              className="p-4 text-center text-sm text-muted-foreground"
            >
              {labels.empty}
            </li>
          ) : (
            shown.map((item) => {
              const active = item.id === selected
              return (
                <li
                  key={item.id}
                  id={`${listId}-${item.id}`}
                  role="option"
                  aria-selected={active}
                  onClick={() => select(item.id)}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-lg px-2.5 py-2 text-sm hover:bg-muted",
                    active && "bg-muted"
                  )}
                >
                  {item.leading}
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate font-medium">{item.title}</span>
                      {item.meta && (
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {item.meta}
                        </span>
                      )}
                    </span>
                    {item.subtitle && (
                      <span className="truncate text-xs text-muted-foreground">
                        {item.subtitle}
                      </span>
                    )}
                  </span>
                </li>
              )
            })
          )}
        </ul>
        {footer && <div className="border-t p-2">{footer}</div>}
      </div>
      <div
        className={cn(
          "flex min-h-0 min-w-0 flex-col overflow-y-auto",
          !selected && "max-md:hidden"
        )}
      >
        {selected ? (
          <>
            <div className="border-b p-2 md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  select(null)
                  // The list shows again on the next frame; move focus back to it.
                  requestAnimationFrame(() => list.current?.focus())
                }}
              >
                <ArrowLeftIcon data-icon="inline-start" />
                {labels.back}
              </Button>
            </div>
            {renderDetail(selected)}
          </>
        ) : (
          (emptyDetail ?? (
            <p className="m-auto p-8 text-sm text-muted-foreground">
              {labels.noSelection}
            </p>
          ))
        )}
      </div>
    </div>
  )
}
