"use client"

// Menus of the block editor: the slash menu items, the suggestion list shared by the slash menu
// and page mentions, and the emoji picker of page icons and callouts.
import type { Editor, JSONContent, Range } from "@tiptap/core"
import { NodeSelection, TextSelection } from "@tiptap/pm/state"
import type { SuggestionOptions } from "@tiptap/suggestion"
import {
  AtSignIcon,
  BookmarkIcon,
  Code2Icon,
  Columns2Icon,
  Columns3Icon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  ImageIcon,
  LightbulbIcon,
  ListCollapseIcon,
  ListIcon,
  ListOrderedIcon,
  ListTodoIcon,
  type LucideIcon,
  MinusIcon,
  QuoteIcon,
  SearchIcon,
  TableIcon,
  TypeIcon,
} from "lucide-react"
import * as React from "react"
import { createPortal } from "react-dom"

import {
  type BlockEditorLabels,
  type BlockEditorMentionItem,
  type BlockKind,
  EMOJI,
  type Store,
  useStore,
} from "@/components/opngw/block-editor-shared"
import { cn } from "@/lib/utils"

/** An entry of the slash menu. */
export interface SlashItem {
  kind: BlockKind
  group: "basic" | "media" | "advanced"
  icon: LucideIcon
  /** Extra search words. */
  keywords: string
  /** Inserts the block at the cursor (the slash and query are already removed). */
  run: (editor: Editor) => void
}

/** The textblock kinds offered by "Turn into". */
export const TURN_INTO: BlockKind[] = [
  "text",
  "heading1",
  "heading2",
  "heading3",
  "bulletList",
  "numberedList",
  "todoList",
  "quote",
  "codeBlock",
]

/**
 * Inserts block content at the cursor: it replaces the current block when that is an empty
 * paragraph and goes below it otherwise. The cursor lands in the first text of the new content,
 * or the new node is selected (`select: "node"`, for images and bookmarks).
 */
export function insertBlock(
  editor: Editor,
  content: JSONContent,
  select: "text" | "node" = "text"
) {
  const { $from } = editor.state.selection
  const depth = Math.max(1, $from.depth)
  const empty =
    $from.parent.type.name === "paragraph" && $from.parent.content.size === 0
  const range = empty
    ? { from: $from.before(depth), to: $from.after(depth) }
    : { from: $from.after(depth), to: $from.after(depth) }
  editor
    .chain()
    .focus()
    .insertContentAt(range, content)
    .command(({ tr }) => {
      const start = Math.min(range.from, tr.doc.content.size)
      const node = tr.doc.nodeAt(start)
      if (select === "node" && node && NodeSelection.isSelectable(node)) {
        tr.setSelection(NodeSelection.create(tr.doc, start))
      } else {
        tr.setSelection(TextSelection.near(tr.doc.resolve(start + 1)))
      }
      return true
    })
    .run()
}

/** Applies a textblock kind to the current selection (used by the slash menu and Turn into). */
export function applyTextKind(editor: Editor, kind: BlockKind, clear = false) {
  const chain = editor.chain().focus()
  if (clear) chain.clearNodes()
  switch (kind) {
    case "heading1":
    case "heading2":
    case "heading3":
      chain.setNode("heading", { level: Number(kind.slice(-1)) })
      break
    case "bulletList":
      chain.toggleBulletList()
      break
    case "numberedList":
      chain.toggleOrderedList()
      break
    case "todoList":
      chain.toggleTaskList()
      break
    case "quote":
      chain.setBlockquote()
      break
    case "codeBlock":
      chain.setCodeBlock()
      break
    default:
      chain.setParagraph()
  }
  chain.run()
}

const columns = (count: number): JSONContent => ({
  type: "columns",
  content: Array.from({ length: count }, () => ({
    type: "column",
    content: [{ type: "paragraph" }],
  })),
})

/** All slash menu items; `mention` only when page mentions are enabled. */
export function slashItems(mentions: boolean): SlashItem[] {
  const text = (kind: BlockKind) => (editor: Editor) =>
    applyTextKind(editor, kind)
  const items: SlashItem[] = [
    {
      kind: "text",
      group: "basic",
      icon: TypeIcon,
      keywords: "paragraph plain",
      run: text("text"),
    },
    {
      kind: "heading1",
      group: "basic",
      icon: Heading1Icon,
      keywords: "h1 title #",
      run: text("heading1"),
    },
    {
      kind: "heading2",
      group: "basic",
      icon: Heading2Icon,
      keywords: "h2 subtitle ##",
      run: text("heading2"),
    },
    {
      kind: "heading3",
      group: "basic",
      icon: Heading3Icon,
      keywords: "h3 ###",
      run: text("heading3"),
    },
    {
      kind: "bulletList",
      group: "basic",
      icon: ListIcon,
      keywords: "ul unordered bullets -",
      run: text("bulletList"),
    },
    {
      kind: "numberedList",
      group: "basic",
      icon: ListOrderedIcon,
      keywords: "ol ordered 1.",
      run: text("numberedList"),
    },
    {
      kind: "todoList",
      group: "basic",
      icon: ListTodoIcon,
      keywords: "task checkbox check []",
      run: text("todoList"),
    },
    {
      kind: "toggle",
      group: "basic",
      icon: ListCollapseIcon,
      keywords: "collapse collapsible details expand",
      run: (editor) =>
        insertBlock(editor, {
          type: "details",
          attrs: { open: true },
          content: [
            { type: "detailsSummary" },
            { type: "detailsContent", content: [{ type: "paragraph" }] },
          ],
        }),
    },
    {
      kind: "quote",
      group: "basic",
      icon: QuoteIcon,
      keywords: "blockquote citation >",
      run: text("quote"),
    },
    {
      kind: "callout",
      group: "basic",
      icon: LightbulbIcon,
      keywords: "note info tip warning admonition",
      run: (editor) =>
        insertBlock(editor, {
          type: "callout",
          content: [{ type: "paragraph" }],
        }),
    },
    {
      kind: "divider",
      group: "basic",
      icon: MinusIcon,
      keywords: "hr rule separator line ---",
      run: (editor) => editor.chain().focus().setHorizontalRule().run(),
    },
    {
      kind: "image",
      group: "media",
      icon: ImageIcon,
      keywords: "picture photo upload",
      run: (editor) => insertBlock(editor, { type: "image" }, "node"),
    },
    {
      kind: "bookmark",
      group: "media",
      icon: BookmarkIcon,
      keywords: "embed link url card web",
      run: (editor) => insertBlock(editor, { type: "bookmark" }, "node"),
    },
    {
      kind: "codeBlock",
      group: "advanced",
      icon: Code2Icon,
      keywords: "snippet pre ```",
      run: text("codeBlock"),
    },
    {
      kind: "table",
      group: "advanced",
      icon: TableIcon,
      keywords: "grid rows cells",
      run: (editor) =>
        editor
          .chain()
          .focus()
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run(),
    },
    {
      kind: "columns2",
      group: "advanced",
      icon: Columns2Icon,
      keywords: "layout side split",
      run: (editor) => insertBlock(editor, columns(2)),
    },
    {
      kind: "columns3",
      group: "advanced",
      icon: Columns3Icon,
      keywords: "layout side split",
      run: (editor) => insertBlock(editor, columns(3)),
    },
  ]
  if (mentions) {
    items.push({
      kind: "mention",
      group: "advanced",
      icon: AtSignIcon,
      keywords: "page link @ reference",
      run: (editor) => editor.chain().focus().insertContent("@").run(),
    })
  }
  return items
}

/** Slash items matching a query by title or keyword. */
export function filterSlashItems(
  items: SlashItem[],
  labels: BlockEditorLabels,
  query: string
): SlashItem[] {
  const q = query.trim().toLowerCase()
  if (!q) return items
  return items.filter((item) =>
    `${labels.blocks[item.kind].title} ${item.keywords}`
      .toLowerCase()
      .includes(q)
  )
}

/** What the open suggestion list shows. */
export interface MenuState {
  kind: "slash" | "mention"
  items: (SlashItem | BlockEditorMentionItem)[]
  index: number
  loading: boolean
  rect: DOMRect | null
  command: (item: SlashItem | BlockEditorMentionItem) => void
}

/**
 * The `render` of a Tiptap suggestion that mirrors its state into a store, which
 * `SuggestionMenu` renders; arrows, Enter and Tab are handled here.
 */
export function suggestionRender(
  store: Store<MenuState | null>,
  kind: MenuState["kind"]
): SuggestionOptions["render"] {
  return () => {
    const show = (
      props: Parameters<
        NonNullable<
          ReturnType<NonNullable<SuggestionOptions["render"]>>["onStart"]
        >
      >[0],
      loading: boolean
    ) =>
      store.set({
        kind,
        items: loading ? (store.get()?.items ?? []) : props.items,
        index: 0,
        loading,
        rect: props.clientRect?.() ?? null,
        command: props.command,
      })
    return {
      onBeforeStart: (props) => show(props, true),
      onStart: (props) => show(props, false),
      onBeforeUpdate: (props) => show(props, kind === "mention"),
      onUpdate: (props) => show(props, false),
      onExit: () => store.set(null),
      onKeyDown: ({ event }) => {
        const state = store.get()
        if (!state) return false
        const count = state.items.length
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          if (!count) return true
          const step = event.key === "ArrowDown" ? 1 : -1
          store.set({ ...state, index: (state.index + step + count) % count })
          return true
        }
        if (event.key === "Enter" || event.key === "Tab") {
          const item = state.items[state.index]
          if (!item) return false
          state.command(item)
          return true
        }
        return false
      },
    }
  }
}

const GROUPS: SlashItem["group"][] = ["basic", "media", "advanced"]

/** The floating list of the slash menu and of page mentions, rendered into `document.body`. */
export function SuggestionMenu({
  store,
  labels,
}: {
  store: Store<MenuState | null>
  labels: BlockEditorLabels
}) {
  const state = useStore(store)
  const id = React.useId()
  if (!state || !state.rect || typeof document === "undefined") return null
  const { rect } = state
  const below = window.innerHeight - rect.bottom > 340
  const style: React.CSSProperties = {
    left: Math.max(8, Math.min(rect.left, window.innerWidth - 328)),
    ...(below
      ? { top: rect.bottom + 6 }
      : { bottom: window.innerHeight - rect.top + 6 }),
  }
  const groupLabel = {
    basic: labels.groupBasic,
    media: labels.groupMedia,
    advanced: labels.groupAdvanced,
  }
  const option = (item: SlashItem | BlockEditorMentionItem, index: number) => {
    const active = index === state.index
    const slash = "kind" in item
    const Icon = slash ? item.icon : undefined
    return (
      <div
        key={slash ? item.kind : item.id}
        id={`${id}-${index}`}
        role="option"
        aria-selected={active}
        ref={
          active
            ? (node) => node?.scrollIntoView({ block: "nearest" })
            : undefined
        }
        onMouseDown={(event) => {
          event.preventDefault()
          state.command(item)
        }}
        onMouseMove={() => {
          if (!active) store.set({ ...state, index })
        }}
        className={cn(
          "flex cursor-default items-center gap-2.5 rounded-md px-2 py-1.5 text-sm select-none",
          active && "bg-accent text-accent-foreground"
        )}
      >
        {slash ? (
          <>
            <span className="grid size-9 shrink-0 place-items-center rounded-md border bg-background">
              {Icon && <Icon className="size-4.5 text-muted-foreground" />}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-medium">
                {labels.blocks[item.kind].title}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {labels.blocks[item.kind].description}
              </span>
            </span>
          </>
        ) : (
          <>
            <span className="w-5 text-center">{item.icon ?? "📄"}</span>
            <span className="truncate">{item.title}</span>
          </>
        )}
      </div>
    )
  }
  return createPortal(
    <div
      role="listbox"
      id={id}
      aria-label={
        state.kind === "slash" ? labels.slashMenu : labels.blocks.mention.title
      }
      aria-activedescendant={
        state.items.length ? `${id}-${state.index}` : undefined
      }
      style={style}
      className="fixed z-50 max-h-80 w-80 overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10"
    >
      {state.items.length === 0 ? (
        <p className="px-2 py-1.5 text-sm text-muted-foreground">
          {state.loading
            ? labels.mentionSearching
            : state.kind === "slash"
              ? labels.noResults
              : labels.mentionEmpty}
        </p>
      ) : state.kind === "slash" ? (
        GROUPS.map((group) => {
          const entries = state.items
            .map((item, index) => ({ item: item as SlashItem, index }))
            .filter(({ item }) => item.group === group)
          if (!entries.length) return null
          return (
            <div key={group} role="group" aria-label={groupLabel[group]}>
              <p className="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">
                {groupLabel[group]}
              </p>
              {entries.map(({ item, index }) => option(item, index))}
            </div>
          )
        })
      ) : (
        state.items.map(option)
      )}
    </div>,
    document.body
  )
}

/** An emoji grid with search, for page icons and callouts. */
export function EmojiPicker({
  labels,
  onSelect,
  onRemove,
}: {
  labels: BlockEditorLabels
  onSelect: (emoji: string) => void
  /** Shows a Remove button. */
  onRemove?: () => void
}) {
  const [query, setQuery] = React.useState("")
  const q = query.trim().toLowerCase()
  const found = q
    ? EMOJI.filter((entry) => entry.words.includes(q) || entry.emoji === q)
    : EMOJI
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={labels.searchEmoji}
            aria-label={labels.searchEmoji}
            className="h-8 w-full rounded-md border border-input bg-transparent pr-2 pl-7 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="h-8 rounded-md px-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            {labels.removeIcon}
          </button>
        )}
      </div>
      {found.length ? (
        <div className="grid max-h-56 grid-cols-8 gap-0.5 overflow-y-auto">
          {found.map((entry) => (
            <button
              key={entry.emoji}
              type="button"
              title={entry.words.split(" ")[0]}
              aria-label={entry.words.split(" ")[0]}
              onClick={() => onSelect(entry.emoji)}
              className="grid size-8 place-items-center rounded-md text-xl hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
            >
              {entry.emoji}
            </button>
          ))}
        </div>
      ) : (
        <p className="py-4 text-center text-sm text-muted-foreground">
          {labels.noEmoji}
        </p>
      )}
    </div>
  )
}

/** Removes the slash and query, then runs a slash item. */
export function runSlashItem(editor: Editor, range: Range, item: SlashItem) {
  editor.chain().focus().deleteRange(range).run()
  item.run(editor)
}
