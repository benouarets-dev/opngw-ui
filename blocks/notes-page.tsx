"use client"

import type { JSONContent } from "@tiptap/core"
import {
  ChevronRightIcon,
  Clock3Icon,
  MenuIcon,
  PlusIcon,
  SearchIcon,
  Share2Icon,
} from "lucide-react"
import * as React from "react"

import {
  BlockEditor,
  type BlockEditorPage,
} from "@/components/opngw/block-editor"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  bullets,
  callout,
  heading,
  LAUNCH_PAGE,
  LAUNCH_PAGE_META,
  mention,
  previewLink,
  text,
  todos,
  toggle,
  uploadImage,
} from "@/examples/block-editor/content"
import { cn } from "@/lib/utils"

interface Note extends BlockEditorPage {
  id: string
  parent: string | null
  content: JSONContent
}

const doc = (...content: JSONContent[]): JSONContent => ({
  type: "doc",
  content,
})

const INITIAL: Note[] = [
  {
    id: "home",
    parent: null,
    title: "Engineering",
    icon: "🏠",
    cover: "gradient:lilac",
    content: doc(
      text(
        "The home of the engineering team. Start with the ",
        mention("launch", "Launch plan", "🚀"),
        " or the ",
        mention("oncall", "On-call handbook", "📟"),
        "."
      ),
      heading(2, "This week"),
      todos(
        [true, "Ship the billing migration"],
        [false, "Review the incident report"],
        [false, "Plan the offsite agenda"]
      )
    ),
  },
  {
    id: "launch",
    parent: "home",
    ...LAUNCH_PAGE_META,
    content: LAUNCH_PAGE,
  },
  {
    id: "oncall",
    parent: "home",
    title: "On-call handbook",
    icon: "📟",
    content: doc(
      callout(
        "🚨",
        "red",
        text("Page the secondary after 15 minutes without an acknowledgement.")
      ),
      heading(2, "Rotation"),
      bullets(
        "One week, Monday 10:00 to Monday 10:00",
        "Primary and secondary from different teams",
        "Hand over in the #oncall channel"
      ),
      toggle(
        "What counts as an incident?",
        text("Anything that breaks an SLO or that a customer reports twice.")
      )
    ),
  },
  {
    id: "runbooks",
    parent: "oncall",
    title: "Runbooks",
    icon: "📒",
    content: doc(text("One page per alert, linked from the alert itself.")),
  },
  {
    id: "failover",
    parent: "runbooks",
    title: "Database failover",
    icon: "🐘",
    content: doc(
      heading(2, "Steps"),
      todos(
        [false, "Check replication lag on the replica"],
        [false, "Promote the replica"],
        [false, "Point the connection pooler at the new primary"]
      )
    ),
  },
  {
    id: "design",
    parent: null,
    title: "Design system",
    icon: "🎨",
    content: doc(
      text("Tokens, components and the rules for using them."),
      heading(2, "Principles"),
      bullets("Quiet by default", "One primary action per view")
    ),
  },
  {
    id: "tokens",
    parent: "design",
    title: "Color tokens",
    icon: "🌈",
    content: doc(text("Semantic tokens only: background, foreground, muted.")),
  },
  {
    id: "retro",
    parent: null,
    title: "Q4 retrospective",
    icon: "🔁",
    content: doc(
      heading(2, "What went well"),
      bullets("Fewer pages at night", "Faster deploys"),
      heading(2, "What to improve"),
      bullets("Flaky end-to-end tests")
    ),
  },
]

function pathOf(notes: Note[], id: string): Note[] {
  const path: Note[] = []
  let current = notes.find((note) => note.id === id)
  while (current) {
    path.unshift(current)
    current = notes.find((note) => note.id === current?.parent)
  }
  return path
}

/**
 * A notes workspace like Notion: a page tree with nested, collapsible pages and emoji icons, a
 * breadcrumb, and the block editor for the open page. Titles and icons update the tree, `@`
 * mentions link pages and open them on click, and `+` adds a sub-page.
 */
export default function NotesPageBlock() {
  const [notes, setNotes] = React.useState(INITIAL)
  const [currentId, setCurrentId] = React.useState("launch")
  const [expanded, setExpanded] = React.useState(
    () => new Set(["home", "oncall"])
  )
  const current = notes.find((note) => note.id === currentId) ?? notes[0]
  const path = pathOf(notes, current.id)

  function open(id: string) {
    setCurrentId(id)
    setExpanded((previous) => {
      const next = new Set(previous)
      pathOf(notes, id).forEach((note) => next.add(note.id))
      return next
    })
  }

  function update(id: string, patch: Partial<Note>) {
    setNotes((previous) =>
      previous.map((note) => (note.id === id ? { ...note, ...patch } : note))
    )
  }

  function add(parent: string | null) {
    const id = `page-${Date.now()}`
    setNotes((previous) => [
      ...previous,
      { id, parent, title: "", content: doc(text()) },
    ])
    if (parent) setExpanded((previous) => new Set(previous).add(parent))
    setCurrentId(id)
  }

  function toggleOpen(id: string) {
    setExpanded((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const tree = (parent: string | null, depth: number): React.ReactNode => {
    const children = notes.filter((note) => note.parent === parent)
    if (!children.length) return null
    return (
      <ul
        role={depth ? "group" : "tree"}
        aria-label={depth ? undefined : "Pages"}
      >
        {children.map((note) => {
          const hasChildren = notes.some((child) => child.parent === note.id)
          const isOpen = expanded.has(note.id)
          const active = note.id === current.id
          return (
            <li
              key={note.id}
              role="treeitem"
              aria-expanded={hasChildren ? isOpen : undefined}
              aria-selected={active}
            >
              <div
                className={cn(
                  "group/item flex h-8 items-center gap-0.5 rounded-md pr-1 text-sm hover:bg-accent",
                  active && "bg-accent font-medium text-accent-foreground"
                )}
                style={{ paddingLeft: 4 + depth * 14 }}
              >
                <button
                  type="button"
                  aria-label={isOpen ? "Collapse" : "Expand"}
                  onClick={() => toggleOpen(note.id)}
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded text-muted-foreground hover:bg-foreground/10",
                    !hasChildren && "invisible"
                  )}
                >
                  <ChevronRightIcon
                    className={cn(
                      "size-3.5 transition-transform",
                      isOpen && "rotate-90"
                    )}
                  />
                </button>
                <button
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => open(note.id)}
                  className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                >
                  <span className="w-5 shrink-0 text-center">
                    {note.icon ?? "📄"}
                  </span>
                  <span className="truncate">{note.title || "Untitled"}</span>
                </button>
                <button
                  type="button"
                  aria-label={`Add a page inside ${note.title || "Untitled"}`}
                  onClick={() => add(note.id)}
                  className="grid size-5 shrink-0 place-items-center rounded text-muted-foreground group-hover/item:opacity-100 hover:bg-foreground/10 focus-visible:opacity-100 pointer-fine:opacity-0"
                >
                  <PlusIcon className="size-3.5" />
                </button>
              </div>
              {hasChildren && isOpen && tree(note.id, depth + 1)}
            </li>
          )
        })}
      </ul>
    )
  }

  const sidebar = (
    <>
      <div className="flex h-12 items-center gap-2 px-3">
        <span className="grid size-6 place-items-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
          A
        </span>
        <span className="truncate text-sm font-medium">Acme workspace</span>
      </div>
      <div className="px-2">
        <button
          type="button"
          className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm text-muted-foreground hover:bg-accent"
        >
          <SearchIcon className="size-4" />
          Search
        </button>
        <button
          type="button"
          className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm text-muted-foreground hover:bg-accent"
        >
          <Clock3Icon className="size-4" />
          Recent
        </button>
      </div>
      <p className="mt-4 px-4 pb-1 text-xs font-medium text-muted-foreground">
        Pages
      </p>
      <nav aria-label="Pages" className="min-h-0 flex-1 overflow-y-auto px-2">
        {tree(null, 0)}
      </nav>
      <div className="border-t p-2">
        <button
          type="button"
          onClick={() => add(null)}
          className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm text-muted-foreground hover:bg-accent"
        >
          <PlusIcon className="size-4" />
          New page
        </button>
      </div>
    </>
  )

  return (
    <div className="flex h-svh bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-muted/30 md:flex">
        {sidebar}
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-3 px-4">
          {/* Phones: the page tree opens as a sheet. */}
          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Pages"
                  className="-ml-2 md:hidden"
                />
              }
            >
              <MenuIcon />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 gap-0 bg-muted p-0 pt-10">
              <SheetTitle className="sr-only">Pages</SheetTitle>
              {sidebar}
            </SheetContent>
          </Sheet>
          <Breadcrumb className="min-w-0 flex-1">
            <BreadcrumbList className="flex-nowrap">
              {path.map((note, i) => (
                <React.Fragment key={note.id}>
                  {i > 0 && <BreadcrumbSeparator />}
                  <BreadcrumbItem className="min-w-0">
                    {i === path.length - 1 ? (
                      <BreadcrumbPage className="truncate">
                        {note.icon} {note.title || "Untitled"}
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink
                        render={<button type="button" />}
                        onClick={() => open(note.id)}
                        className="truncate"
                      >
                        {note.icon} {note.title || "Untitled"}
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </React.Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            Edited just now
          </span>
          <Button variant="ghost" size="sm">
            <Share2Icon />
            Share
          </Button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <BlockEditor
            key={current.id}
            defaultValue={current.content}
            page={current}
            onPageChange={(page) => update(current.id, page)}
            onChange={(content) => update(current.id, { content })}
            onUploadImage={uploadImage}
            onLinkPreview={previewLink}
            onMentionSearch={async (query) =>
              notes
                .filter(
                  (note) =>
                    note.id !== current.id &&
                    (note.title ?? "")
                      .toLowerCase()
                      .includes(query.toLowerCase())
                )
                .slice(0, 8)
                .map((note) => ({
                  id: note.id,
                  title: note.title || "Untitled",
                  icon: note.icon,
                }))
            }
            onMentionClick={(id) => {
              if (notes.some((note) => note.id === id)) open(id)
            }}
          />
        </div>
      </main>
    </div>
  )
}
