"use client"

import { type Editor, Extension, type JSONContent } from "@tiptap/core"
import {
  Details,
  DetailsContent,
  DetailsSummary,
} from "@tiptap/extension-details"
import { Highlight } from "@tiptap/extension-highlight"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import { TableKit } from "@tiptap/extension-table"
import { Color, TextStyle } from "@tiptap/extension-text-style"
import { UniqueID } from "@tiptap/extension-unique-id"
import { Placeholder } from "@tiptap/extensions"
import type { Node as PMNode } from "@tiptap/pm/model"
import { NodeSelection, PluginKey, TextSelection } from "@tiptap/pm/state"
import { dropPoint } from "@tiptap/pm/transform"
import type { EditorView } from "@tiptap/pm/view"
import { EditorContent, useEditor, useEditorState } from "@tiptap/react"
import { BubbleMenu } from "@tiptap/react/menus"
import { StarterKit } from "@tiptap/starter-kit"
import { Suggestion } from "@tiptap/suggestion"
import {
  BoldIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  CodeIcon,
  CopyIcon,
  ExternalLinkIcon,
  GripVerticalIcon,
  ImageIcon,
  ItalicIcon,
  LinkIcon,
  MessageSquareIcon,
  MoreHorizontalIcon,
  PaletteIcon,
  PlusIcon,
  RepeatIcon,
  SmileIcon,
  StrikethroughIcon,
  Trash2Icon,
  UnderlineIcon,
  UnlinkIcon,
} from "lucide-react"
import * as React from "react"

import {
  applyTextKind,
  filterSlashItems,
  type MenuState,
  runSlashItem,
  type SlashItem,
  slashItems,
  SuggestionMenu,
  suggestionRender,
  TURN_INTO,
} from "@/components/opngw/block-editor-menus"
import {
  BlockColorAttribute,
  Bookmark,
  type BlockRange,
  BlockSelection,
  blockSelectionKey,
  Callout,
  CodeBlockShiki,
  colorBlocks,
  Column,
  Columns,
  createPageMention,
  deleteBlocks,
  duplicateBlocks,
  EmojiButton,
  ImageBlock,
  setBlockSelection,
  spanBlocks,
} from "@/components/opngw/block-editor-nodes"
import {
  BLOCK_COLORS,
  BLOCK_EDITOR_LABELS,
  type BlockEditorContextValue,
  type BlockEditorLabels,
  type BlockEditorLinkPreview,
  type BlockEditorMentionItem,
  BlockEditorContext,
  type BlockKind,
  COLOR_VARS_CLASS,
  COVER_GRADIENTS,
  coverBackground,
  createStore,
  type Store,
  useStore,
} from "@/components/opngw/block-editor-shared"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export {
  BLOCK_EDITOR_LABELS,
  type BlockEditorLabels,
  type BlockEditorLinkPreview,
  type BlockEditorMentionItem,
}

/** The page around the content: title, emoji icon, cover and width. */
export interface BlockEditorPage {
  title?: string
  /** An emoji. */
  icon?: string
  /** An image URL or `gradient:<name>` of the built-in gradients. */
  cover?: string
  fullWidth?: boolean
}

/** A selection the user wants to comment on. */
export interface BlockEditorCommentTarget {
  from: number
  to: number
  text: string
}

const CONTENT_CLASS = [
  "min-h-32 text-[15px] leading-7 outline-none",
  "*:my-1 [&_[data-type=column]>*]:my-1 [&_[data-type=columns]]:my-2",
  "[&_h1]:mt-8 [&_h1]:mb-1 [&_h1]:text-3xl [&_h1]:leading-tight [&_h1]:font-semibold [&_h1]:tracking-tight",
  "[&_h2]:mt-6 [&_h2]:mb-0.5 [&_h2]:text-2xl [&_h2]:leading-snug [&_h2]:font-semibold [&_h2]:tracking-tight",
  "[&_h3]:mt-4 [&_h3]:text-xl [&_h3]:leading-snug [&_h3]:font-semibold",
  "[&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:my-0.5 [&_li>p]:my-0",
  "[&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:pl-0.5",
  "[&_li[data-checked]]:flex [&_li[data-checked]]:items-start [&_li[data-checked]]:gap-2",
  "[&_li[data-checked]>label]:mt-1.5 [&_li[data-checked]>label]:flex [&_li[data-checked]>label]:select-none",
  "[&_li[data-checked]>div]:min-w-0 [&_li[data-checked]>div]:flex-1",
  "[&_li[data-checked=true]>div]:text-muted-foreground [&_li[data-checked=true]>div]:line-through",
  "[&_input[type=checkbox]]:size-4 [&_input[type=checkbox]]:accent-primary",
  "[&_blockquote]:border-l-3 [&_blockquote]:border-foreground/80 [&_blockquote]:pl-4 [&_blockquote]:text-[1.05em]",
  "[&_hr]:my-5 [&_hr]:border-border [&_hr.ProseMirror-selectednode]:border-primary",
  "[&_a:not([class])]:underline [&_a:not([class])]:decoration-foreground/30 [&_a:not([class])]:underline-offset-4 [&_a:not([class]):hover]:decoration-foreground",
  "[&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.85em] [&_:not(pre)>code]:text-(--bk-red)",
  "[&_mark]:rounded-sm [&_mark]:px-0.5 [&_mark]:text-inherit",
  "[&_.tableWrapper]:my-3 [&_.tableWrapper]:overflow-x-auto [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm",
  "[&_td]:border [&_td]:px-2.5 [&_td]:py-1.5 [&_td]:align-top [&_th]:border [&_th]:bg-muted/50 [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:text-left [&_th]:align-top [&_th]:font-medium",
  "[&_td>p]:my-0 [&_th>p]:my-0 [&_.selectedCell]:bg-primary/10",
  "[&_[data-type=details]]:flex [&_[data-type=details]]:gap-1 [&_[data-type=details]>div]:min-w-0 [&_[data-type=details]>div]:flex-1",
  "[&_[data-type=details]>button]:mt-1 [&_[data-type=details]>button]:grid [&_[data-type=details]>button]:size-5 [&_[data-type=details]>button]:shrink-0 [&_[data-type=details]>button]:place-items-center [&_[data-type=details]>button]:rounded [&_[data-type=details]>button]:text-[9px] [&_[data-type=details]>button]:text-muted-foreground [&_[data-type=details]>button]:transition-transform [&_[data-type=details]>button]:before:content-['▶'] [&_[data-type=details]>button:hover]:bg-accent [&_[data-type=details].is-open>button]:rotate-90",
  "[&_summary]:list-none [&_[data-type=detailsContent]>*]:my-1",
  "[&_.is-empty]:before:pointer-events-none [&_.is-empty]:before:float-left [&_.is-empty]:before:h-0 [&_.is-empty]:before:text-muted-foreground/60 [&_.is-empty]:before:content-[attr(data-placeholder)]",
  "[&_.bk-selected]:rounded-sm [&_.bk-selected]:bg-primary/10 [&_.bk-selected]:ring-2 [&_.bk-selected]:ring-primary/20",
].join(" ")

/** Nodes that get a stable `id` (for block links). */
const ID_TYPES = [
  "paragraph",
  "heading",
  "blockquote",
  "bulletList",
  "orderedList",
  "taskList",
  "codeBlock",
  "callout",
  "details",
  "image",
  "bookmark",
  "columns",
  "table",
  "horizontalRule",
]

type Panel = "main" | "link" | "color" | "turn"

interface Bridge {
  labels: BlockEditorLabels
  placeholder?: string
  onMentionSearch?: (query: string) => Promise<BlockEditorMentionItem[]>
  onMentionClick?: (id: string) => void
}

interface Hover {
  pos: number
  top: number
  left: number
}

interface TocEntry {
  level: number
  text: string
}

/** The handle-level block under a point: top-level blocks and blocks inside columns. */
function blockAtPoint(
  view: EditorView,
  x: number,
  y: number
): { pos: number; dom: HTMLElement } | null {
  const inside = (parent: PMNode, start: number) => {
    let offset = 0
    for (let i = 0; i < parent.childCount; i++) {
      const child = parent.child(i)
      const pos = start + offset
      offset += child.nodeSize
      const dom = view.nodeDOM(pos)
      if (!(dom instanceof HTMLElement)) continue
      const rect = dom.getBoundingClientRect()
      if (y >= rect.top - 3 && y <= rect.bottom + 3) {
        return { pos, dom, node: child }
      }
    }
    return null
  }
  let hit = inside(view.state.doc, 0)
  while (hit && hit.node.type.name === "columns") {
    let column: { pos: number; node: PMNode } | null = null
    let offset = 0
    for (let i = 0; i < hit.node.childCount; i++) {
      const child = hit.node.child(i)
      const pos = hit.pos + 1 + offset
      offset += child.nodeSize
      const dom = view.nodeDOM(pos)
      if (!(dom instanceof HTMLElement)) continue
      const rect = dom.getBoundingClientRect()
      if (x >= rect.left - 48 && x <= rect.right) column = { pos, node: child }
    }
    if (!column) break
    const inner = inside(column.node, column.pos + 1)
    if (!inner) break
    hit = inner
  }
  return hit
}

/** Starts dragging blocks from the handle; the drop is handled by `handleDrop`. */
function startBlockDrag(
  view: EditorView,
  range: BlockRange,
  drag: React.RefObject<BlockRange | null>,
  event: React.DragEvent
) {
  drag.current = range
  view.dragging = {
    slice: view.state.doc.slice(range.from, range.to),
    move: true,
  }
  const dom = view.nodeDOM(range.from)
  if (dom instanceof HTMLElement) event.dataTransfer.setDragImage(dom, 0, 0)
  event.dataTransfer.effectAllowed = "move"
  event.dataTransfer.setData(
    "text/plain",
    view.state.doc.textBetween(range.from, range.to, "\n")
  )
  setBlockSelection(view, range)
}

function endBlockDrag(
  view: EditorView,
  drag: React.RefObject<BlockRange | null>
) {
  drag.current = null
  view.dragging = null
}

function rangeAt(editor: Editor, pos: number): BlockRange | null {
  const node = editor.state.doc.nodeAt(pos)
  return node ? { from: pos, to: pos + node.nodeSize } : null
}

/** The block kind at the cursor, for the "Turn into" button. */
function kindAt(editor: Editor): BlockKind {
  if (editor.isActive("taskList")) return "todoList"
  if (editor.isActive("orderedList")) return "numberedList"
  if (editor.isActive("bulletList")) return "bulletList"
  if (editor.isActive("blockquote")) return "quote"
  if (editor.isActive("codeBlock")) return "codeBlock"
  for (const level of [1, 2, 3] as const) {
    if (editor.isActive("heading", { level })) return `heading${level}`
  }
  return "text"
}

/**
 * A Notion-style block editor on Tiptap (ProseMirror).
 *
 * - **Slash menu** (`/`) with search and keyboard navigation: text, headings, lists, to-dos,
 *   toggles, quotes, callouts, dividers, code (Shiki, language select), tables, images (upload
 *   or link), bookmarks, 2 or 3 columns and page mentions (`@`, via `onMentionSearch`).
 * - **Blocks**: a hover handle to drag blocks (also into columns) and to open the block menu
 *   (turn into, colour, duplicate, copy link, delete); `+` inserts below. Shift+click on handles,
 *   Escape and Shift+↑/↓ select several blocks.
 * - **Inline**: a bubble toolbar on selections (marks, link, colour and highlight, turn into,
 *   comment), Markdown shortcuts (`#`, `-`, `1.`, `[]`, `>`, ```, `---`) and ⌘ shortcuts (⌘B,
 *   ⌘I, ⌘U, ⌘E, ⌘K, ⌘D, ⌘⇧S, ⌘⌥1–3).
 * - **Page**: optional cover, emoji icon and big title, a full-width option and a table of
 *   contents for pages with three or more headings (wide screens).
 *
 * The content is Tiptap JSON (`value`/`defaultValue`, `onChange`), the page around it
 * `page`/`defaultPage` and `onPageChange`. Colours are stored as `var(--bk-<colour>)` so they
 * follow light and dark mode.
 */
export function BlockEditor({
  value,
  defaultValue,
  onChange,
  readOnly = false,
  placeholder,
  page: pageProp,
  defaultPage,
  onPageChange,
  pageChrome = true,
  tableOfContents = true,
  onUploadImage,
  onMentionSearch,
  onMentionClick,
  onLinkPreview,
  onComment,
  getBlockLink,
  labels: custom,
  className,
}: {
  /** The content as Tiptap JSON (controlled). */
  value?: JSONContent
  /** The initial content (uncontrolled). */
  defaultValue?: JSONContent
  onChange?: (json: JSONContent) => void
  readOnly?: boolean
  /** The placeholder of an empty paragraph. */
  placeholder?: string
  /** Title, icon, cover and width (controlled). */
  page?: BlockEditorPage
  defaultPage?: BlockEditorPage
  onPageChange?: (page: BlockEditorPage) => void
  /** Shows cover, icon and title above the content. */
  pageChrome?: boolean
  /** Shows a table of contents for three or more headings. */
  tableOfContents?: boolean
  /** Uploads an image (blocks and covers) and resolves to its URL. */
  onUploadImage?: (file: File) => Promise<string>
  /** Finds pages for `@` mentions; without it there are no mentions. */
  onMentionSearch?: (query: string) => Promise<BlockEditorMentionItem[]>
  /** A click on a page mention. */
  onMentionClick?: (id: string) => void
  /** Loads the card of a bookmark. */
  onLinkPreview?: (url: string) => Promise<BlockEditorLinkPreview>
  /** Shows a Comment button in the bubble toolbar. */
  onComment?: (target: BlockEditorCommentTarget) => void
  /** The URL of a block for "Copy link"; by default the page URL with `#<id>`. */
  getBlockLink?: (id: string) => string
  labels?: Partial<BlockEditorLabels>
  className?: string
}) {
  const labels: BlockEditorLabels = {
    ...BLOCK_EDITOR_LABELS,
    ...custom,
    blocks: { ...BLOCK_EDITOR_LABELS.blocks, ...custom?.blocks },
    colors: { ...BLOCK_EDITOR_LABELS.colors, ...custom?.colors },
  }
  const [innerPage, setInnerPage] = React.useState<BlockEditorPage>(
    defaultPage ?? {}
  )
  const page = pageProp ?? innerPage
  const [stores] = React.useState(() => ({
    menu: createStore<MenuState | null>(null),
    panel: createStore<Panel>("main"),
  }))
  const [bridge] = React.useState(() =>
    createStore<Bridge>({
      labels,
      placeholder,
      onMentionSearch,
      onMentionClick,
    })
  )
  const drag = React.useRef<BlockRange | null>(null)
  const lastEmitted = React.useRef<JSONContent | undefined>(value)
  const [hover, setHover] = React.useState<Hover | null>(null)
  const [menu, setMenu] = React.useState<BlockRange | null>(null)
  const [toc, setToc] = React.useState<TocEntry[]>([])
  const [initialContent] = React.useState(() => value ?? defaultValue)
  const [extensions] = React.useState(() =>
    createExtensions(bridge, stores, Boolean(onMentionSearch))
  )

  function readToc(editor: Editor) {
    const entries: TocEntry[] = []
    editor.state.doc.descendants((node) => {
      if (node.type.name === "heading") {
        entries.push({ level: node.attrs.level, text: node.textContent })
        return false
      }
      return !node.isTextblock
    })
    setToc((previous) =>
      previous.length === entries.length &&
      previous.every(
        (entry, i) =>
          entry.level === entries[i].level && entry.text === entries[i].text
      )
        ? previous
        : entries
    )
  }

  const editor = useEditor({
    extensions,
    content: initialContent,
    editable: !readOnly,
    immediatelyRender: false,
    editorProps: {
      attributes: { class: CONTENT_CLASS, "aria-label": labels.editor },
      handleDrop: (view, event) => {
        const range = drag.current
        if (!range) return false
        drag.current = null
        const at = view.posAtCoords({ left: event.clientX, top: event.clientY })
        if (!at) return true
        const slice = view.state.doc.slice(range.from, range.to)
        const target = dropPoint(view.state.doc, at.pos, slice) ?? at.pos
        if (target >= range.from && target <= range.to) return true
        try {
          const tr = view.state.tr.delete(range.from, range.to)
          const insertAt = tr.mapping.map(target)
          tr.insert(insertAt, slice.content)
          tr.setMeta(blockSelectionKey, {
            from: insertAt,
            to: insertAt + slice.content.size,
          })
          view.dispatch(tr.scrollIntoView())
        } catch {
          // The blocks do not fit there.
        }
        return true
      },
      handleClickOn: (_view, _pos, node) => {
        const onClick = bridge.get().onMentionClick
        if (node.type.name !== "mention" || !onClick) return false
        onClick(String(node.attrs.id))
        return true
      },
    },
    onCreate: ({ editor }) => readToc(editor),
    onUpdate: ({ editor }) => {
      const json = editor.getJSON()
      lastEmitted.current = json
      onChange?.(json)
      readToc(editor)
    },
    onSelectionUpdate: () => stores.panel.set("main"),
  })

  /** Keeps callbacks, `readOnly` and a controlled `value` in sync after each render. */
  function attach(node: HTMLDivElement | null) {
    if (!node) return
    bridge.set({ labels, placeholder, onMentionSearch, onMentionClick })
    if (!editor || editor.isDestroyed) return
    if (editor.isEditable === readOnly) editor.setEditable(!readOnly, false)
    if (value && value !== lastEmitted.current) {
      lastEmitted.current = value
      editor.commands.setContent(value, { emitUpdate: false })
      readToc(editor)
    }
  }

  function updatePage(patch: Partial<BlockEditorPage>) {
    const next = { ...page, ...patch }
    if (pageProp === undefined) setInnerPage(next)
    onPageChange?.(next)
  }

  function track(event: React.MouseEvent<HTMLDivElement>) {
    if (!editor || readOnly || menu) return
    const hit = blockAtPoint(editor.view, event.clientX, event.clientY)
    if (!hit) return
    const box = event.currentTarget.getBoundingClientRect()
    const rect = hit.dom.getBoundingClientRect()
    const style = getComputedStyle(hit.dom)
    const line = parseFloat(style.lineHeight) || 28
    const top =
      rect.top -
      box.top +
      (parseFloat(style.paddingTop) || 0) +
      Math.max(0, (Math.min(line, 44) - 24) / 2)
    const left = rect.left - box.left
    if (
      !hover ||
      hover.pos !== hit.pos ||
      hover.top !== top ||
      hover.left !== left
    ) {
      setHover({ pos: hit.pos, top, left })
    }
  }

  /** The blocks the handle acts on: the selected blocks when they include the hovered one. */
  function handleRange(): BlockRange | null {
    if (!editor || !hover) return null
    const range = rangeAt(editor, hover.pos)
    if (!range) return null
    const pinned = blockSelectionKey.getState(editor.state)
    return pinned && pinned.from <= range.from && range.to <= pinned.to
      ? pinned
      : range
  }

  function openMenu(shift: boolean) {
    if (!editor || !hover) return
    const range = rangeAt(editor, hover.pos)
    if (!range) return
    const pinned = blockSelectionKey.getState(editor.state)
    if (shift && pinned) {
      setBlockSelection(editor.view, spanBlocks(editor.state, pinned, range))
      editor.view.focus()
      return
    }
    if (shift) {
      setBlockSelection(editor.view, range)
      editor.view.focus()
      return
    }
    const target = handleRange() ?? range
    setBlockSelection(editor.view, target)
    setMenu(target)
  }

  function addBelow() {
    const range = editor && hover ? rangeAt(editor, hover.pos) : null
    if (!editor || !range) return
    editor
      .chain()
      .insertContentAt(range.to, {
        type: "paragraph",
        content: [{ type: "text", text: "/" }],
      })
      .focus(range.to + 2)
      .run()
  }

  function turnInto(kind: BlockKind) {
    if (!editor || !menu) return
    const range = menu
    editor
      .chain()
      .focus()
      .command(({ tr }) => {
        tr.setSelection(
          TextSelection.between(
            tr.doc.resolve(range.from),
            tr.doc.resolve(range.to)
          )
        )
        tr.setMeta(blockSelectionKey, null)
        return true
      })
      .run()
    applyTextKind(editor, kind, true)
  }

  function copyLink() {
    if (!editor || !menu) return
    const id = editor.state.doc.nodeAt(menu.from)?.attrs.id
    if (!id) return
    const href = getBlockLink
      ? getBlockLink(String(id))
      : `${window.location.href.split("#")[0]}#${id}`
    void navigator.clipboard?.writeText(href)
  }

  function scrollToHeading(index: number) {
    if (!editor) return
    let n = 0
    editor.state.doc.descendants((node, pos) => {
      if (n > index) return false
      if (node.type.name === "heading") {
        if (n === index) {
          const dom = editor.view.nodeDOM(pos)
          if (dom instanceof HTMLElement)
            dom.scrollIntoView({ behavior: "smooth", block: "start" })
        }
        n++
        return false
      }
      return !node.isTextblock
    })
  }

  const context: BlockEditorContextValue = {
    labels,
    readOnly,
    onUploadImage,
    onLinkPreview,
  }
  const cover = pageChrome ? coverBackground(page.cover) : undefined

  return (
    <BlockEditorContext.Provider value={context}>
      <div
        ref={attach}
        className={cn(
          "relative bg-background text-foreground",
          COLOR_VARS_CLASS,
          className
        )}
      >
        {cover && (
          <PageCover
            background={cover}
            readOnly={readOnly}
            labels={labels}
            onUploadImage={onUploadImage}
            onChange={(next) => updatePage({ cover: next })}
          />
        )}
        <div
          onMouseMove={track}
          onMouseLeave={() => {
            if (!menu) setHover(null)
          }}
          className={cn(
            "relative mx-auto w-full px-12 pb-16 sm:px-16",
            page.fullWidth ? "max-w-none" : "max-w-3xl"
          )}
        >
          {pageChrome && (
            <PageHeader
              page={page}
              hasCover={Boolean(cover)}
              readOnly={readOnly}
              labels={labels}
              onChange={updatePage}
              onEnter={() => editor?.commands.focus("start")}
            />
          )}
          <EditorContent editor={editor} />
          {editor && !readOnly && hover && (
            <div
              className="absolute z-10 flex items-center text-muted-foreground"
              style={{ top: hover.top, left: hover.left - 48 }}
            >
              <button
                type="button"
                aria-label={labels.addBlock}
                title={labels.addBlock}
                onClick={addBelow}
                className="grid size-6 place-items-center rounded hover:bg-accent hover:text-accent-foreground"
              >
                <PlusIcon className="size-4" />
              </button>
              <DropdownMenu
                open={menu !== null}
                onOpenChange={(open, details) => {
                  if (!open) {
                    setMenu(null)
                    return
                  }
                  openMenu(Boolean((details.event as MouseEvent)?.shiftKey))
                }}
              >
                <DropdownMenuTrigger
                  aria-label={labels.dragHandle}
                  title={labels.dragHandle}
                  draggable
                  onDragStart={(event) => {
                    const range = handleRange()
                    if (range) startBlockDrag(editor.view, range, drag, event)
                  }}
                  onDragEnd={() => endBlockDrag(editor.view, drag)}
                  className="grid h-6 w-5 cursor-grab place-items-center rounded hover:bg-accent hover:text-accent-foreground active:cursor-grabbing"
                >
                  <GripVerticalIcon className="size-4" />
                </DropdownMenuTrigger>
                <BlockMenu
                  labels={labels}
                  onTurnInto={turnInto}
                  onColor={(color) => {
                    if (menu) colorBlocks(editor.view, menu, color)
                  }}
                  onDuplicate={() => {
                    if (menu) duplicateBlocks(editor.view, menu)
                  }}
                  onCopyLink={copyLink}
                  onDelete={() => {
                    if (menu) deleteBlocks(editor.view, menu)
                    setHover(null)
                  }}
                />
              </DropdownMenu>
            </div>
          )}
        </div>
        {tableOfContents && toc.length >= 3 && (
          <TableOfContents
            entries={toc}
            label={labels.tableOfContents}
            onSelect={scrollToHeading}
          />
        )}
        {editor && !readOnly && (
          <BubbleMenu
            editor={editor}
            options={{ placement: "top", offset: 8, flip: true, shift: true }}
            shouldShow={({ editor: current, state, from, to }) =>
              current.isEditable &&
              from !== to &&
              !(state.selection instanceof NodeSelection) &&
              !blockSelectionKey.getState(state) &&
              !current.isActive("codeBlock") &&
              state.doc.textBetween(from, to, " ").trim().length > 0
            }
            className="z-40"
          >
            <BubbleToolbar
              editor={editor}
              labels={labels}
              panelStore={stores.panel}
              onComment={onComment}
            />
          </BubbleMenu>
        )}
        <SuggestionMenu store={stores.menu} labels={labels} />
      </div>
    </BlockEditorContext.Provider>
  )
}

function createExtensions(
  bridge: Store<Bridge>,
  stores: { menu: Store<MenuState | null>; panel: Store<Panel> },
  mentions: boolean
) {
  const items = slashItems(mentions)
  const SlashCommand = Extension.create({
    name: "slashCommand",
    addProseMirrorPlugins() {
      return [
        Suggestion<SlashItem, SlashItem>({
          editor: this.editor,
          pluginKey: new PluginKey("blockEditorSlash"),
          char: "/",
          allow: ({ state, range }) =>
            !state.doc.resolve(range.from).parent.type.spec.code,
          items: ({ query }) =>
            filterSlashItems(items, bridge.get().labels, query),
          command: ({ editor, range, props }) =>
            runSlashItem(editor, range, props),
          render: suggestionRender(stores.menu, "slash"),
        }),
      ]
    },
  })
  const Shortcuts = Extension.create({
    name: "blockEditorShortcuts",
    addKeyboardShortcuts() {
      return {
        "Mod-k": ({ editor }) => {
          if (editor.state.selection.empty) return false
          stores.panel.set("link")
          return true
        },
      }
    },
  })
  return [
    StarterKit.configure({
      codeBlock: false,
      dropcursor: { color: false, width: 2, class: "bg-primary" },
      link: {
        openOnClick: false,
        autolink: true,
        defaultProtocol: "https",
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      },
    }),
    CodeBlockShiki,
    TaskList,
    TaskItem.configure({ nested: true }),
    Details.configure({ persist: true }),
    DetailsSummary,
    DetailsContent,
    TableKit.configure({ table: { resizable: false } }),
    TextStyle,
    Color,
    Highlight.configure({ multicolor: true }),
    ImageBlock,
    Bookmark,
    Callout,
    Columns,
    Column,
    BlockColorAttribute,
    BlockSelection.configure({
      isMenuOpen: () => stores.menu.get() !== null,
    }),
    UniqueID.configure({
      types: ID_TYPES,
      generateID: () => `b${Math.random().toString(36).slice(2, 10)}`,
    }),
    Placeholder.configure({
      includeChildren: true,
      placeholder: ({ node }) => {
        const { labels, placeholder } = bridge.get()
        if (node.type.name === "heading")
          return `${labels.headingPlaceholder} ${node.attrs.level}`
        if (node.type.name === "detailsSummary") return labels.togglePlaceholder
        return placeholder ?? labels.placeholder
      },
    }),
    SlashCommand,
    Shortcuts,
    createPageMention({
      char: "@",
      pluginKey: new PluginKey("blockEditorMention"),
      allow: () => Boolean(bridge.get().onMentionSearch),
      items: async ({ query }) =>
        (await bridge.get().onMentionSearch?.(query)) ?? [],
      command: ({ editor, range, props }) => {
        const item = props as unknown as BlockEditorMentionItem
        editor
          .chain()
          .focus()
          .insertContentAt(range, [
            {
              type: "mention",
              attrs: {
                id: item.id,
                label: item.title,
                icon: item.icon ?? null,
              },
            },
            { type: "text", text: " " },
          ])
          .run()
      },
      render: suggestionRender(stores.menu, "mention"),
    }),
  ]
}

function BlockMenu({
  labels,
  onTurnInto,
  onColor,
  onDuplicate,
  onCopyLink,
  onDelete,
}: {
  labels: BlockEditorLabels
  onTurnInto: (kind: BlockKind) => void
  onColor: (color: string | null) => void
  onDuplicate: () => void
  onCopyLink: () => void
  onDelete: () => void
}) {
  return (
    <DropdownMenuContent
      aria-label={labels.blockMenu}
      side="bottom"
      align="start"
      className="w-56"
      finalFocus={false}
    >
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>
          <RepeatIcon />
          {labels.turnInto}
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="w-48">
          {TURN_INTO.map((kind) => (
            <DropdownMenuItem key={kind} onClick={() => onTurnInto(kind)}>
              {labels.blocks[kind].title}
            </DropdownMenuItem>
          ))}
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>
          <PaletteIcon />
          {labels.color}
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="max-h-96 w-48">
          <DropdownMenuGroup>
            <DropdownMenuLabel>{labels.textColor}</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => onColor(null)}>
              <ColorChip />
              {labels.defaultColor}
            </DropdownMenuItem>
            {BLOCK_COLORS.map((color) => (
              <DropdownMenuItem key={color} onClick={() => onColor(color)}>
                <ColorChip text={color} />
                {labels.colors[color]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>{labels.backgroundColor}</DropdownMenuLabel>
            {BLOCK_COLORS.map((color) => (
              <DropdownMenuItem
                key={color}
                onClick={() => onColor(`${color}-bg`)}
              >
                <ColorChip background={color} />
                {labels.colors[color]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuItem onClick={onDuplicate}>
        <CopyIcon />
        {labels.duplicate}
        <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem onClick={onCopyLink}>
        <LinkIcon />
        {labels.copyLink}
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" onClick={onDelete}>
        <Trash2Icon />
        {labels.delete}
        <DropdownMenuShortcut>Del</DropdownMenuShortcut>
      </DropdownMenuItem>
    </DropdownMenuContent>
  )
}

function ColorChip({
  text,
  background,
}: {
  text?: string
  background?: string
}) {
  return (
    <span
      aria-hidden
      className="grid size-5 shrink-0 place-items-center rounded border text-xs font-semibold"
      style={{
        color: text ? `var(--bk-${text})` : undefined,
        backgroundColor: background ? `var(--bk-${background}-bg)` : undefined,
      }}
    >
      {background ? "" : "A"}
    </span>
  )
}

function BubbleToolbar({
  editor,
  labels,
  panelStore,
  onComment,
}: {
  editor: Editor
  labels: BlockEditorLabels
  panelStore: Store<Panel>
  onComment?: (target: BlockEditorCommentTarget) => void
}) {
  const panel = useStore(panelStore)
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      code: e.isActive("code"),
      link: e.isActive("link"),
      href: (e.getAttributes("link").href as string | undefined) ?? "",
      kind: kindAt(e),
    }),
  })
  const keep = (event: React.MouseEvent) => event.preventDefault()
  const button = (
    label: string,
    Icon: React.ComponentType<{ className?: string }>,
    active: boolean,
    run: () => void
  ) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onMouseDown={keep}
      onClick={run}
      className={cn(
        "grid size-8 place-items-center rounded-md hover:bg-accent hover:text-accent-foreground",
        active && "text-primary"
      )}
    >
      <Icon className="size-4" />
    </button>
  )
  const back = (
    <button
      type="button"
      aria-label={labels.back}
      title={labels.back}
      onMouseDown={keep}
      onClick={() => panelStore.set("main")}
      className="grid size-8 shrink-0 place-items-center rounded-md hover:bg-accent"
    >
      <ChevronLeftIcon className="size-4" />
    </button>
  )
  const shell =
    "flex items-center gap-0.5 rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10"

  if (panel === "link") {
    return (
      <form
        className={cn(shell, "w-80")}
        onSubmit={(event) => {
          event.preventDefault()
          const raw = String(
            new FormData(event.currentTarget).get("href") ?? ""
          ).trim()
          const chain = editor.chain().focus().extendMarkRange("link")
          if (!raw) chain.unsetLink().run()
          else
            chain
              .setLink({
                href: /^[a-z][\w+.-]*:|^[/#]/i.test(raw)
                  ? raw
                  : `https://${raw}`,
              })
              .run()
          panelStore.set("main")
        }}
      >
        {back}
        <input
          name="href"
          defaultValue={state.href}
          ref={(input) => input?.focus()}
          placeholder={labels.linkPlaceholder}
          aria-label={labels.link}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault()
              panelStore.set("main")
              editor.commands.focus()
            }
          }}
          className="h-8 min-w-0 flex-1 bg-transparent px-1.5 text-sm outline-none"
        />
        {state.link && (
          <>
            <a
              href={state.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={labels.openLink}
              title={labels.openLink}
              className="grid size-8 place-items-center rounded-md hover:bg-accent"
            >
              <ExternalLinkIcon className="size-4" />
            </a>
            {button(labels.removeLink, UnlinkIcon, false, () => {
              editor.chain().focus().extendMarkRange("link").unsetLink().run()
              panelStore.set("main")
            })}
          </>
        )}
      </form>
    )
  }

  if (panel === "color") {
    const swatch = (
      key: string,
      label: string,
      chip: React.ReactNode,
      run: () => void
    ) => (
      <button
        key={key}
        type="button"
        aria-label={label}
        title={label}
        onMouseDown={keep}
        onClick={run}
        className="grid size-7 place-items-center rounded-md hover:bg-accent"
      >
        {chip}
      </button>
    )
    return (
      <div className={cn(shell, "flex-col items-stretch gap-1 p-1.5")}>
        <div className="flex items-center gap-1">
          {back}
          <span className="text-xs font-medium text-muted-foreground">
            {labels.textColor}
          </span>
        </div>
        <div className="flex gap-0.5">
          {swatch("text-default", labels.defaultColor, <ColorChip />, () =>
            editor.chain().focus().unsetColor().run()
          )}
          {BLOCK_COLORS.map((color) =>
            swatch(
              `text-${color}`,
              `${labels.textColor}: ${labels.colors[color]}`,
              <ColorChip text={color} />,
              () => editor.chain().focus().setColor(`var(--bk-${color})`).run()
            )
          )}
        </div>
        <span className="px-1 text-xs font-medium text-muted-foreground">
          {labels.backgroundColor}
        </span>
        <div className="flex gap-0.5">
          {swatch("bg-default", labels.defaultColor, <ColorChip />, () =>
            editor.chain().focus().unsetHighlight().run()
          )}
          {BLOCK_COLORS.map((color) =>
            swatch(
              `bg-${color}`,
              `${labels.backgroundColor}: ${labels.colors[color]}`,
              <ColorChip background={color} />,
              () =>
                editor
                  .chain()
                  .focus()
                  .setHighlight({ color: `var(--bk-${color}-bg)` })
                  .run()
            )
          )}
        </div>
      </div>
    )
  }

  if (panel === "turn") {
    return (
      <div className={cn(shell, "w-52 flex-col items-stretch")}>
        <div className="flex items-center gap-1">
          {back}
          <span className="text-xs font-medium text-muted-foreground">
            {labels.turnInto}
          </span>
        </div>
        {TURN_INTO.map((kind) => (
          <button
            key={kind}
            type="button"
            aria-pressed={state.kind === kind}
            onMouseDown={keep}
            onClick={() => {
              applyTextKind(editor, kind, true)
              panelStore.set("main")
            }}
            className={cn(
              "rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent",
              state.kind === kind && "font-medium text-primary"
            )}
          >
            {labels.blocks[kind].title}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div role="toolbar" aria-label={labels.formatting} className={shell}>
      <button
        type="button"
        aria-label={labels.turnInto}
        title={labels.turnInto}
        onMouseDown={keep}
        onClick={() => panelStore.set("turn")}
        className="flex h-8 items-center gap-1 rounded-md px-2 text-sm hover:bg-accent"
      >
        {labels.blocks[state.kind].title}
        <ChevronDownIcon className="size-3.5 text-muted-foreground" />
      </button>
      <span className="mx-0.5 h-5 w-px bg-border" />
      {button(labels.bold, BoldIcon, state.bold, () =>
        editor.chain().focus().toggleBold().run()
      )}
      {button(labels.italic, ItalicIcon, state.italic, () =>
        editor.chain().focus().toggleItalic().run()
      )}
      {button(labels.underline, UnderlineIcon, state.underline, () =>
        editor.chain().focus().toggleUnderline().run()
      )}
      {button(labels.strike, StrikethroughIcon, state.strike, () =>
        editor.chain().focus().toggleStrike().run()
      )}
      {button(labels.code, CodeIcon, state.code, () =>
        editor.chain().focus().toggleCode().run()
      )}
      {button(labels.link, LinkIcon, state.link, () => panelStore.set("link"))}
      {button(labels.color, PaletteIcon, false, () => panelStore.set("color"))}
      {onComment && (
        <>
          <span className="mx-0.5 h-5 w-px bg-border" />
          {button(labels.comment, MessageSquareIcon, false, () => {
            const { from, to } = editor.state.selection
            onComment({
              from,
              to,
              text: editor.state.doc.textBetween(from, to, " "),
            })
          })}
        </>
      )}
    </div>
  )
}

function PageCover({
  background,
  readOnly,
  labels,
  onUploadImage,
  onChange,
}: {
  background: string
  readOnly: boolean
  labels: BlockEditorLabels
  onUploadImage?: (file: File) => Promise<string>
  onChange: (cover: string | undefined) => void
}) {
  return (
    <div
      className="group/cover relative h-44 w-full sm:h-56"
      style={{ background }}
    >
      {!readOnly && (
        <div className="absolute right-4 bottom-3 flex gap-1 group-hover/cover:opacity-100 focus-within:opacity-100 has-data-popup-open:opacity-100 pointer-fine:opacity-0">
          <CoverPicker
            labels={labels}
            onUploadImage={onUploadImage}
            onChange={onChange}
          >
            {labels.changeCover}
          </CoverPicker>
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="h-7 rounded-md bg-background/90 px-2 text-xs font-medium shadow-sm hover:bg-background"
          >
            {labels.removeCover}
          </button>
        </div>
      )}
    </div>
  )
}

function CoverPicker({
  labels,
  onUploadImage,
  onChange,
  children,
  className,
}: {
  labels: BlockEditorLabels
  onUploadImage?: (file: File) => Promise<string>
  onChange: (cover: string) => void
  children: React.ReactNode
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const pick = (cover: string) => {
    onChange(cover)
    setOpen(false)
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          "h-7 rounded-md bg-background/90 px-2 text-xs font-medium shadow-sm hover:bg-background",
          className
        )}
      >
        {children}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <p className="text-xs font-medium text-muted-foreground">
          {labels.coverGallery}
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          {Object.entries(COVER_GRADIENTS).map(([name, css]) => (
            <button
              key={name}
              type="button"
              aria-label={name}
              title={name}
              onClick={() => pick(`gradient:${name}`)}
              className="h-10 rounded-md ring-offset-2 ring-offset-popover hover:ring-2 hover:ring-ring/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              style={{ background: css }}
            />
          ))}
        </div>
        {onUploadImage && (
          <label className="flex h-8 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed text-sm hover:bg-accent">
            <ImageIcon className="size-4" />
            {busy ? labels.uploading : labels.coverUpload}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={busy}
              onChange={async (event) => {
                const file = event.target.files?.[0]
                if (!file) return
                setBusy(true)
                try {
                  pick(await onUploadImage(file))
                } finally {
                  setBusy(false)
                }
              }}
            />
          </label>
        )}
        <form
          className="flex gap-1.5"
          onSubmit={(event) => {
            event.preventDefault()
            const url = String(
              new FormData(event.currentTarget).get("cover") ?? ""
            ).trim()
            if (url) pick(url)
          }}
        >
          <input
            name="cover"
            type="url"
            placeholder={labels.coverLinkPlaceholder}
            aria-label={labels.coverLink}
            className="h-8 min-w-0 flex-1 rounded-md border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <button
            type="submit"
            className="h-8 rounded-md bg-primary px-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {labels.apply}
          </button>
        </form>
      </PopoverContent>
    </Popover>
  )
}

function PageHeader({
  page,
  hasCover,
  readOnly,
  labels,
  onChange,
  onEnter,
}: {
  page: BlockEditorPage
  hasCover: boolean
  readOnly: boolean
  labels: BlockEditorLabels
  onChange: (patch: Partial<BlockEditorPage>) => void
  onEnter: () => void
}) {
  const chip =
    "flex h-7 items-center gap-1.5 rounded-md px-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
  return (
    <div
      className={cn(
        "group/page relative mb-2",
        hasCover ? (page.icon ? "-mt-12" : "pt-6") : "pt-12"
      )}
    >
      {page.icon && (
        <EmojiButton
          value={page.icon}
          label={labels.changeIcon}
          disabled={readOnly}
          onChange={(icon) => onChange({ icon })}
          onRemove={() => onChange({ icon: undefined })}
          className="relative size-20 text-[64px] leading-none"
        />
      )}
      {!readOnly && (
        <div className="mt-2 flex h-7 flex-wrap gap-1 group-hover/page:opacity-100 focus-within:opacity-100 has-data-popup-open:opacity-100 pointer-fine:opacity-0">
          {!page.icon && (
            <EmojiButton
              value=""
              label={labels.addIcon}
              onChange={(icon) => onChange({ icon })}
              className={chip}
            >
              <SmileIcon className="size-4" />
              {labels.addIcon}
            </EmojiButton>
          )}
          {!hasCover && (
            <button
              type="button"
              className={chip}
              onClick={() => {
                const names = Object.keys(COVER_GRADIENTS)
                onChange({
                  cover: `gradient:${names[Math.floor(Math.random() * names.length)]}`,
                })
              }}
            >
              <ImageIcon className="size-4" />
              {labels.addCover}
            </button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={labels.pageOptions}
              title={labels.pageOptions}
              className={cn(chip, "ml-auto")}
            >
              <MoreHorizontalIcon className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuCheckboxItem
                checked={Boolean(page.fullWidth)}
                onCheckedChange={(checked) =>
                  onChange({ fullWidth: Boolean(checked) })
                }
              >
                {labels.fullWidth}
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
      {readOnly ? (
        <h1 className="mt-3 text-4xl leading-tight font-bold tracking-tight break-words">
          {page.title || labels.untitled}
        </h1>
      ) : (
        <textarea
          rows={1}
          value={page.title ?? ""}
          placeholder={labels.untitled}
          aria-label={labels.untitled}
          onChange={(event) =>
            onChange({ title: event.target.value.replace(/\n/g, " ") })
          }
          onKeyDown={(event) => {
            const input = event.currentTarget
            if (
              event.key === "Enter" ||
              (event.key === "ArrowDown" &&
                input.selectionStart === input.value.length)
            ) {
              event.preventDefault()
              onEnter()
            }
          }}
          className="mt-3 field-sizing-content w-full resize-none bg-transparent text-4xl leading-tight font-bold tracking-tight outline-none placeholder:text-muted-foreground/40"
        />
      )}
    </div>
  )
}

function TableOfContents({
  entries,
  label,
  onSelect,
}: {
  entries: TocEntry[]
  label: string
  onSelect: (index: number) => void
}) {
  return (
    <nav
      aria-label={label}
      className="pointer-events-none absolute top-0 right-3 hidden h-full xl:block"
    >
      <div className="group/toc pointer-events-auto sticky top-24 mt-24 flex flex-col items-end">
        <div className="flex flex-col items-end gap-2 py-2 group-focus-within/toc:invisible group-hover/toc:invisible">
          {entries.map((entry, i) => (
            <span
              key={i}
              className="h-0.5 rounded-full bg-muted-foreground/40"
              style={{ width: 16 - (entry.level - 1) * 4 }}
            />
          ))}
        </div>
        <ul className="invisible absolute top-0 right-0 max-h-[60vh] w-60 overflow-y-auto rounded-lg bg-popover p-1.5 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 group-focus-within/toc:visible group-hover/toc:visible">
          {entries.map((entry, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                className="w-full truncate rounded-md py-1 pr-2 text-left text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                style={{ paddingLeft: 8 + (entry.level - 1) * 12 }}
              >
                {entry.text || "—"}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
