"use client"

import {
  BookUserIcon,
  DownloadIcon,
  MergeIcon,
  SearchIcon,
  StarIcon,
  Trash2Icon,
  UploadIcon,
  UsersIcon,
} from "lucide-react"
import * as React from "react"

import {
  contactLetter,
  contactName,
  contactSortKey,
  findDuplicateContacts,
  type GwAddressBook,
  type GwContact,
  itemColor,
} from "@/components/opngw/groupware-shared"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export interface ContactsListLabels {
  books: string
  all: string
  starred: string
  groups: string
  shared: string
  search: string
  list: string
  jump: string
  selectAll: string
  select: string
  selected: string
  merge: string
  mergeHint: string
  import: string
  export: string
  delete: string
  empty: string
  noMatch: string
  members: string
  loading: string
}

export const CONTACTS_LIST_LABELS: ContactsListLabels = {
  books: "Address books",
  all: "All contacts",
  starred: "Favourites",
  groups: "Groups",
  shared: "Shared by {owner}",
  search: "Search contacts",
  list: "Contacts",
  jump: "Jump to letter",
  selectAll: "Select all",
  select: "Select {name}",
  selected: "{count} selected",
  merge: "Merge duplicates ({count})",
  mergeHint: "{count} sets of contacts look like the same person.",
  import: "Import vCard",
  export: "Export vCard",
  delete: "Delete",
  empty: "No contacts yet.",
  noMatch: "No contacts match.",
  members: "{count} members",
  loading: "Loading contacts",
}

const fill = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""))

/**
 * Address books (personal and shared, a colour each), favourites and contact groups as a
 * sidebar. `current` is `all`, `starred`, `book:<id>` or `group:<id>`.
 */
export function AddressBookNav({
  books,
  groups = [],
  current,
  onSelect,
  counts = {},
  labels: custom,
  className,
}: {
  books: GwAddressBook[]
  /** Contacts of kind `group`. */
  groups?: GwContact[]
  current: string
  onSelect: (id: string) => void
  /** Counts by the same ids as `current`. */
  counts?: Record<string, number>
  labels?: Partial<ContactsListLabels>
  className?: string
}) {
  const labels = { ...CONTACTS_LIST_LABELS, ...custom }
  const entry = (
    id: string,
    name: string,
    icon: React.ReactNode,
    sub?: string
  ) => (
    <li key={id}>
      <button
        type="button"
        aria-current={current === id ? "page" : undefined}
        onClick={() => onSelect(id)}
        className={cn(
          "flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-left text-sm",
          current === id
            ? "bg-accent font-medium text-accent-foreground"
            : "hover:bg-muted"
        )}
        title={sub}
      >
        {icon}
        <span className="min-w-0 flex-1 truncate">{name}</span>
        {counts[id] ? (
          <span className="text-xs text-muted-foreground tabular-nums">
            {counts[id]}
          </span>
        ) : null}
      </button>
    </li>
  )
  return (
    <nav
      aria-label={labels.books}
      className={cn("flex flex-col gap-4", className)}
    >
      <ul className="flex flex-col gap-0.5">
        {entry(
          "all",
          labels.all,
          <BookUserIcon className="size-4 text-muted-foreground" />
        )}
        {entry(
          "starred",
          labels.starred,
          <StarIcon className="size-4 text-muted-foreground" />
        )}
      </ul>
      <section className="flex flex-col gap-1">
        <h3 className="px-2 text-xs font-medium text-muted-foreground">
          {labels.books}
        </h3>
        <ul className="flex flex-col gap-0.5">
          {books.map((b, i) =>
            entry(
              `book:${b.id}`,
              b.name,
              <span
                className="size-3 shrink-0 rounded-sm"
                style={{ backgroundColor: itemColor(b, i) }}
              />,
              b.shared && b.owner
                ? fill(labels.shared, { owner: b.owner })
                : undefined
            )
          )}
        </ul>
      </section>
      {groups.length ? (
        <section className="flex flex-col gap-1">
          <h3 className="px-2 text-xs font-medium text-muted-foreground">
            {labels.groups}
          </h3>
          <ul className="flex flex-col gap-0.5">
            {groups.map((g) =>
              entry(
                `group:${g.id}`,
                contactName(g),
                <UsersIcon className="size-4 text-muted-foreground" />
              )
            )}
          </ul>
        </section>
      ) : null}
    </nav>
  )
}

const HEADER = 28
const ROW = 56

/**
 * A contacts list: search, letter sections with an A–Z jump bar, checkboxes with shift-click
 * ranges, a bulk bar (export, delete), duplicate detection with a merge action, and vCard
 * import. Only the visible rows render. Arrow keys move, Enter opens, Space selects.
 */
export function ContactsList({
  contacts,
  activeId,
  onOpen,
  selected = [],
  onSelectedChange,
  onMergeDuplicates,
  onImport,
  onExport,
  onDelete,
  locale,
  loading = false,
  labels: custom,
  className,
}: {
  contacts: GwContact[]
  activeId?: string
  onOpen?: (id: string) => void
  selected?: string[]
  onSelectedChange?: (ids: string[]) => void
  /** Gets the sets of duplicates (`findDuplicateContacts`) to merge. */
  onMergeDuplicates?: (groups: GwContact[][]) => void
  /** Gets the text of picked `.vcf` files. */
  onImport?: (vcard: string) => void
  /** Gets the ids to export (all when nothing is selected). */
  onExport?: (ids: string[]) => void
  onDelete?: (ids: string[]) => void
  locale?: string
  /** Skeleton rows under a letter heading while the contacts load. */
  loading?: boolean
  labels?: Partial<ContactsListLabels>
  className?: string
}) {
  const labels = { ...CONTACTS_LIST_LABELS, ...custom }
  const baseId = React.useId()
  const [query, setQuery] = React.useState("")
  const [view, setView] = React.useState({ top: 0, height: 600 })
  const anchor = React.useRef<string | undefined>(undefined)
  const scrollerRef = React.useRef<HTMLDivElement | null>(null)
  const fileInput = React.useRef<HTMLInputElement>(null)
  const collator = new Intl.Collator(locale ?? "en-US", { sensitivity: "base" })
  const q = query.trim().toLowerCase()
  const filtered = contacts
    .filter(
      (c) =>
        !q ||
        contactName(c).toLowerCase().includes(q) ||
        c.org?.toLowerCase().includes(q) ||
        c.emails?.some((e) => e.value.toLowerCase().includes(q)) ||
        c.phones?.some((p) =>
          p.value.replace(/\s/g, "").includes(q.replace(/\s/g, ""))
        )
    )
    .sort((a, b) => collator.compare(contactSortKey(a), contactSortKey(b)))
  const duplicates = onMergeDuplicates ? findDuplicateContacts(contacts) : []

  // Rows: letter headers and contacts, with their offsets.
  const rows: {
    kind: "header" | "contact"
    letter: string
    contact?: GwContact
    top: number
  }[] = []
  let top = 0
  let last = ""
  for (const c of filtered) {
    const letter = contactLetter(c)
    if (letter !== last) {
      rows.push({ kind: "header", letter, top })
      top += HEADER
      last = letter
    }
    rows.push({ kind: "contact", letter, contact: c, top })
    top += ROW
  }
  const total = top
  const visible = rows.filter(
    (r) => r.top + ROW > view.top - 400 && r.top < view.top + view.height + 400
  )
  const letters = [...new Set(rows.map((r) => r.letter))]
  const order = filtered.map((c) => c.id)
  const selectedSet = new Set(selected)
  const activeIndex = order.indexOf(activeId ?? "")

  const toggle = (id: string, range: boolean) => {
    const from = anchor.current ? order.indexOf(anchor.current) : -1
    const to = order.indexOf(id)
    if (range && from >= 0) {
      const ids = order.slice(Math.min(from, to), Math.max(from, to) + 1)
      onSelectedChange?.([...new Set([...selected, ...ids])])
    } else {
      onSelectedChange?.(
        selectedSet.has(id)
          ? selected.filter((s) => s !== id)
          : [...selected, id]
      )
    }
    anchor.current = id
  }
  const scrollToRow = (index: number) => {
    const node = scrollerRef.current
    const row = rows.find((r) => r.contact?.id === order[index])
    if (!node || !row) return
    if (row.top < node.scrollTop) node.scrollTop = row.top - HEADER
    else if (row.top + ROW > node.scrollTop + node.clientHeight)
      node.scrollTop = row.top + ROW - node.clientHeight
  }

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="flex flex-col gap-2 border-b p-3">
        <label className="flex h-9 items-center gap-2 rounded-lg border bg-muted/40 px-2.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
          <SearchIcon className="size-4 text-muted-foreground" />
          <input
            type="search"
            aria-label={labels.search}
            placeholder={labels.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
        </label>
        <div
          role="toolbar"
          aria-label={labels.list}
          className="flex min-h-8 flex-wrap items-center gap-1"
        >
          <Checkbox
            aria-label={labels.selectAll}
            checked={filtered.length > 0 && selected.length === filtered.length}
            indeterminate={
              selected.length > 0 && selected.length < filtered.length
            }
            onCheckedChange={() =>
              onSelectedChange?.(
                selected.length === filtered.length ? [] : order
              )
            }
            className="mr-2 ml-1"
          />
          {selected.length ? (
            <span className="mr-1 text-xs text-muted-foreground">
              {fill(labels.selected, { count: selected.length })}
            </span>
          ) : null}
          {onExport ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={labels.export}
              title={labels.export}
              onClick={() => onExport(selected.length ? selected : order)}
            >
              <DownloadIcon />
            </Button>
          ) : null}
          {onDelete && selected.length ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={labels.delete}
              title={labels.delete}
              onClick={() => onDelete(selected)}
            >
              <Trash2Icon />
            </Button>
          ) : null}
          {onImport ? (
            <>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={labels.import}
                title={labels.import}
                onClick={() => fileInput.current?.click()}
              >
                <UploadIcon />
              </Button>
              <input
                ref={fileInput}
                type="file"
                accept=".vcf,text/vcard"
                multiple
                hidden
                onChange={async (e) => {
                  for (const f of Array.from(e.target.files ?? []))
                    onImport(await f.text())
                  e.target.value = ""
                }}
              />
            </>
          ) : null}
          {duplicates.length ? (
            <Button
              variant="outline"
              size="sm"
              className="ml-auto"
              title={fill(labels.mergeHint, { count: duplicates.length })}
              onClick={() => onMergeDuplicates?.(duplicates)}
            >
              <MergeIcon /> {fill(labels.merge, { count: duplicates.length })}
            </Button>
          ) : null}
        </div>
      </div>
      {loading ? (
        <div role="status" className="min-h-0 flex-1 overflow-hidden">
          <span className="sr-only">{labels.loading}</span>
          {[0, 1, 2, 3, 4, 5, 6].map((i) =>
            i === 0 || i === 4 ? (
              <div
                key={i}
                className="flex items-center px-4"
                style={{ height: HEADER }}
              >
                <Skeleton className="h-3 w-3" />
              </div>
            ) : (
              <div
                key={i}
                className="flex items-center gap-3 px-3"
                style={{ height: ROW }}
              >
                <span className="size-4 shrink-0" />
                <Skeleton className="size-9 shrink-0 rounded-full" />
                <span className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className={cn("h-3.5", i % 2 ? "w-32" : "w-40")} />
                  <Skeleton className={cn("h-3", i % 3 ? "w-44" : "w-28")} />
                </span>
              </div>
            )
          )}
        </div>
      ) : filtered.length === 0 ? (
        <p className="p-8 text-center text-sm text-muted-foreground">
          {q ? labels.noMatch : labels.empty}
        </p>
      ) : (
        <div className="relative flex min-h-0 flex-1">
          <div
            ref={(node) => {
              scrollerRef.current = node
              if (!node) return
              const observer = new ResizeObserver(() =>
                setView((v) =>
                  v.height === node.clientHeight
                    ? v
                    : { top: node.scrollTop, height: node.clientHeight }
                )
              )
              observer.observe(node)
              return () => observer.disconnect()
            }}
            onScroll={(e) =>
              setView({
                top: e.currentTarget.scrollTop,
                height: e.currentTarget.clientHeight,
              })
            }
            role="listbox"
            aria-label={labels.list}
            aria-multiselectable
            aria-activedescendant={
              activeId && visible.some((r) => r.contact?.id === activeId)
                ? `${baseId}-${activeId}`
                : undefined
            }
            tabIndex={0}
            onKeyDown={(e) => {
              const move = (i: number) => {
                const next = order[Math.max(0, Math.min(order.length - 1, i))]
                if (!next) return
                onOpen?.(next)
                scrollToRow(order.indexOf(next))
              }
              if (e.key === "ArrowDown") move(activeIndex + 1)
              else if (e.key === "ArrowUp") move(activeIndex - 1)
              else if (e.key === " " && activeId) toggle(activeId, e.shiftKey)
              else if (e.key === "Home") move(0)
              else if (e.key === "End") move(order.length - 1)
              else return
              e.preventDefault()
            }}
            className="min-h-0 flex-1 overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            <div className="relative" style={{ height: total }}>
              {visible.map((r) =>
                r.kind === "header" ? (
                  <div
                    key={`h-${r.letter}`}
                    role="presentation"
                    className="absolute inset-x-0 flex items-center bg-background/95 px-4 text-xs font-semibold text-muted-foreground"
                    style={{ top: r.top, height: HEADER }}
                  >
                    {r.letter}
                  </div>
                ) : (
                  <div
                    key={r.contact!.id}
                    id={`${baseId}-${r.contact!.id}`}
                    role="option"
                    aria-selected={r.contact!.id === activeId}
                    aria-checked={selectedSet.has(r.contact!.id)}
                    onClick={(e) => {
                      if (e.shiftKey || e.metaKey || e.ctrlKey)
                        toggle(r.contact!.id, e.shiftKey)
                      else onOpen?.(r.contact!.id)
                    }}
                    className={cn(
                      "group/contact absolute inset-x-0 flex cursor-pointer items-center gap-3 px-3 text-sm",
                      r.contact!.id === activeId
                        ? "bg-accent text-accent-foreground"
                        : "hover:bg-muted/60"
                    )}
                    style={{ top: r.top, height: ROW }}
                  >
                    <span
                      onClick={(e) => {
                        e.stopPropagation()
                        toggle(r.contact!.id, e.shiftKey)
                      }}
                      className="flex"
                    >
                      <Checkbox
                        tabIndex={-1}
                        aria-label={fill(labels.select, {
                          name: contactName(r.contact!),
                        })}
                        checked={selectedSet.has(r.contact!.id)}
                        className={cn(
                          !selected.length &&
                            "group-hover/contact:opacity-100 pointer-fine:opacity-0"
                        )}
                      />
                    </span>
                    {r.contact!.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={r.contact!.photo}
                        alt=""
                        className="size-9 rounded-full object-cover"
                      />
                    ) : r.contact!.kind === "group" ? (
                      <span className="grid size-9 place-items-center rounded-full bg-muted">
                        <UsersIcon className="size-4" />
                      </span>
                    ) : (
                      <UserAvatar
                        name={contactName(r.contact!)}
                        email={r.contact!.emails?.[0]?.value ?? r.contact!.id}
                        className="size-9 rounded-full"
                      />
                    )}
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex items-center gap-1.5 truncate font-medium">
                        {contactName(r.contact!)}
                        {r.contact!.starred ? (
                          <StarIcon className="size-3 fill-amber-400 text-amber-400" />
                        ) : null}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {r.contact!.kind === "group"
                          ? fill(labels.members, {
                              count: r.contact!.members?.length ?? 0,
                            })
                          : [r.contact!.org, r.contact!.emails?.[0]?.value]
                              .filter(Boolean)
                              .join(" · ")}
                      </span>
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
          <nav
            aria-label={labels.jump}
            className="flex w-6 shrink-0 flex-col items-center justify-center gap-px py-2 text-[10px]"
          >
            {letters.map((l) => (
              <button
                key={l}
                type="button"
                aria-label={`${labels.jump} ${l}`}
                onClick={() => {
                  const row = rows.find(
                    (r) => r.kind === "header" && r.letter === l
                  )
                  if (row && scrollerRef.current)
                    scrollerRef.current.scrollTop = row.top
                }}
                className="w-5 rounded font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {l}
              </button>
            ))}
          </nav>
        </div>
      )}
    </div>
  )
}
