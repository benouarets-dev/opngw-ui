"use client"

// The custom nodes and plugins of the block editor: callouts, columns, bookmarks, images with
// upload, code blocks highlighted by Shiki, page mentions, block colours and the block selection.
import {
  Extension,
  mergeAttributes,
  Node,
  type NodeViewProps,
} from "@tiptap/core"
import { CodeBlock } from "@tiptap/extension-code-block"
import { Image } from "@tiptap/extension-image"
import { Mention, type MentionOptions } from "@tiptap/extension-mention"
import type { Node as PMNode } from "@tiptap/pm/model"
import {
  type EditorState,
  NodeSelection,
  Plugin,
  PluginKey,
  TextSelection,
} from "@tiptap/pm/state"
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view"
import {
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from "@tiptap/react"
import {
  CheckIcon,
  CopyIcon,
  ImageIcon,
  LinkIcon,
  UploadIcon,
} from "lucide-react"
import type { HighlighterCore } from "shiki/core"
import * as React from "react"

import { EmojiPicker } from "@/components/opngw/block-editor-menus"
import {
  BLOCK_COLORS,
  type BlockColor,
  BlockEditorContext,
  colorStyle,
  safeUrl,
} from "@/components/opngw/block-editor-shared"
import {
  DOCS_LANGUAGES,
  resolveLanguage,
} from "@/components/opngw/docs-highlight"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/** Nodes that take a block colour (`blockColor`, rendered as `data-color` and a style). */
export const COLORABLE = [
  "paragraph",
  "heading",
  "blockquote",
  "bulletList",
  "orderedList",
  "taskList",
  "details",
  "callout",
]

/** Adds the `blockColor` attribute to the colourable nodes. */
export const BlockColorAttribute = Extension.create({
  name: "blockColor",
  addGlobalAttributes() {
    return [
      {
        types: COLORABLE,
        attributes: {
          blockColor: {
            default: null,
            parseHTML: (element) => element.getAttribute("data-color"),
            renderHTML: (attributes) => {
              const style = colorStyle(attributes.blockColor)
              return style ? { "data-color": attributes.blockColor, style } : {}
            },
          },
        },
      },
    ]
  },
})

/** Two or three columns side by side; each column holds blocks. */
export const Columns = Node.create({
  name: "columns",
  group: "block",
  content: "column{2,3}",
  defining: true,
  isolating: true,
  parseHTML: () => [{ tag: 'div[data-type="columns"]' }],
  renderHTML({ HTMLAttributes, node }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "columns",
        class: "grid gap-x-12",
        style: `grid-template-columns: repeat(${node.childCount}, minmax(0, 1fr))`,
      }),
      0,
    ]
  },
})

/** One column of `Columns`. */
export const Column = Node.create({
  name: "column",
  content: "block+",
  isolating: true,
  parseHTML: () => [{ tag: 'div[data-type="column"]' }],
  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "column",
        class: "min-w-0",
      }),
      0,
    ]
  },
})

/** An emoji button that opens the emoji picker. */
export function EmojiButton({
  value,
  label,
  onChange,
  onRemove,
  disabled,
  className,
  children,
}: {
  value: string
  label: string
  /** Shown instead of the emoji, e.g. an "Add icon" text. */
  children?: React.ReactNode
  onChange: (emoji: string) => void
  onRemove?: () => void
  disabled?: boolean
  className?: string
}) {
  const { labels } = React.useContext(BlockEditorContext)
  const [open, setOpen] = React.useState(false)
  if (disabled) {
    return (
      <span className={cn("select-none", className)} aria-hidden>
        {value}
      </span>
    )
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={label}
        title={label}
        className={cn(
          "grid place-items-center rounded-md outline-none select-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/50",
          className
        )}
      >
        {children ?? value}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <EmojiPicker
          labels={labels}
          onSelect={(emoji) => {
            onChange(emoji)
            setOpen(false)
          }}
          onRemove={
            onRemove
              ? () => {
                  onRemove()
                  setOpen(false)
                }
              : undefined
          }
        />
      </PopoverContent>
    </Popover>
  )
}

function CalloutView({ node, updateAttributes }: NodeViewProps) {
  const { labels, readOnly } = React.useContext(BlockEditorContext)
  const color = BLOCK_COLORS.includes(node.attrs.color as BlockColor)
    ? (node.attrs.color as BlockColor)
    : "gray"
  const text = colorStyle(node.attrs.blockColor)
  return (
    <NodeViewWrapper
      id={node.attrs.id ?? undefined}
      data-type="callout"
      className="my-1 flex gap-2.5 rounded-md px-3.5 py-3"
      style={{
        backgroundColor: `var(--bk-${color}-bg)`,
        color: text ? `var(--bk-${String(node.attrs.blockColor)})` : undefined,
      }}
    >
      <div contentEditable={false} className="shrink-0">
        <EmojiButton
          value={node.attrs.emoji || "💡"}
          label={labels.calloutIcon}
          disabled={readOnly}
          onChange={(emoji) => updateAttributes({ emoji })}
          className="size-7 text-xl"
        />
      </div>
      <NodeViewContent className="min-w-0 flex-1 *:my-0.5 first:*:mt-0.5" />
    </NodeViewWrapper>
  )
}

/** A callout: an emoji and a coloured box around blocks. */
export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,
  addAttributes() {
    return {
      emoji: {
        default: "💡",
        parseHTML: (element) => element.getAttribute("data-emoji"),
        renderHTML: (attributes) => ({ "data-emoji": attributes.emoji }),
      },
      color: {
        default: "gray",
        parseHTML: (element) => element.getAttribute("data-callout-color"),
        renderHTML: (attributes) => ({
          "data-callout-color": attributes.color,
        }),
      },
    }
  },
  parseHTML: () => [{ tag: 'div[data-type="callout"]' }],
  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, { "data-type": "callout" }),
      0,
    ]
  },
  addNodeView() {
    return ReactNodeViewRenderer(CalloutView)
  },
})

function hostOf(url: string) {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

function BookmarkView({ node, updateAttributes, selected }: NodeViewProps) {
  const { labels, readOnly, onLinkPreview } =
    React.useContext(BlockEditorContext)
  const [loading, setLoading] = React.useState(false)
  const url = safeUrl(node.attrs.url)
  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = new FormData(event.currentTarget).get("url")
    let next = String(input ?? "").trim()
    if (!next) return
    if (!/^https?:\/\//i.test(next)) next = `https://${next}`
    updateAttributes({ url: next })
    if (!onLinkPreview) return
    setLoading(true)
    try {
      const preview = await onLinkPreview(next)
      updateAttributes({
        title: preview.title,
        description: preview.description ?? null,
        image: preview.image ?? null,
      })
    } catch {
      // Keep the plain link card.
    } finally {
      setLoading(false)
    }
  }
  if (!url) {
    if (readOnly) return <NodeViewWrapper />
    return (
      <NodeViewWrapper className="my-2" contentEditable={false}>
        <form
          onSubmit={create}
          className={cn(
            "flex items-center gap-2 rounded-md border bg-muted/40 p-2",
            selected && "ring-2 ring-ring/50"
          )}
        >
          <LinkIcon className="ml-1 size-4 shrink-0 text-muted-foreground" />
          <input
            name="url"
            type="url"
            inputMode="url"
            ref={selected ? (input) => input?.focus() : undefined}
            placeholder={labels.bookmarkPlaceholder}
            aria-label={labels.blocks.bookmark.title}
            className="h-8 min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
          <button
            type="submit"
            className="h-8 shrink-0 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {labels.createBookmark}
          </button>
        </form>
      </NodeViewWrapper>
    )
  }
  const image = safeUrl(node.attrs.image)
  return (
    <NodeViewWrapper
      id={node.attrs.id ?? undefined}
      className="my-2"
      contentEditable={false}
    >
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "flex overflow-hidden rounded-md border transition-colors hover:bg-muted/50",
          selected && "ring-2 ring-ring/50"
        )}
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1 p-3.5">
          <span className="truncate text-sm font-medium">
            {loading ? labels.loadingPreview : node.attrs.title || hostOf(url)}
          </span>
          {node.attrs.description && (
            <span className="line-clamp-2 text-xs text-muted-foreground">
              {node.attrs.description}
            </span>
          )}
          <span className="mt-auto flex items-center gap-1.5 truncate pt-1 text-xs text-muted-foreground">
            <LinkIcon className="size-3 shrink-0" />
            {url}
          </span>
        </span>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element -- framework-neutral
          <img
            src={image}
            alt=""
            draggable={false}
            className="hidden w-44 shrink-0 object-cover sm:block"
          />
        )}
      </a>
    </NodeViewWrapper>
  )
}

/** A bookmark: a link shown as a card with title, description and image. */
export const Bookmark = Node.create({
  name: "bookmark",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      url: { default: null },
      title: { default: null },
      description: { default: null },
      image: { default: null },
    }
  },
  parseHTML: () => [{ tag: 'div[data-type="bookmark"]' }],
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "bookmark" })]
  },
  addNodeView() {
    return ReactNodeViewRenderer(BookmarkView)
  },
})

function ImageView({ node, updateAttributes, selected }: NodeViewProps) {
  const { labels, readOnly, onUploadImage } =
    React.useContext(BlockEditorContext)
  const [mode, setMode] = React.useState<"upload" | "link">(
    onUploadImage ? "upload" : "link"
  )
  const [state, setState] = React.useState<"idle" | "busy" | "failed">("idle")
  const src = safeUrl(node.attrs.src)
  if (src) {
    return (
      <NodeViewWrapper id={node.attrs.id ?? undefined} className="my-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- framework-neutral */}
        <img
          src={src}
          alt={node.attrs.alt ?? ""}
          title={node.attrs.title ?? undefined}
          draggable={false}
          className={cn(
            "max-w-full rounded-md",
            selected && "ring-2 ring-ring/50"
          )}
        />
      </NodeViewWrapper>
    )
  }
  if (readOnly) return <NodeViewWrapper />
  async function upload(file: File | undefined) {
    if (!file || !onUploadImage) return
    setState("busy")
    try {
      updateAttributes({ src: await onUploadImage(file), alt: file.name })
      setState("idle")
    } catch {
      setState("failed")
    }
  }
  return (
    <NodeViewWrapper className="my-2" contentEditable={false}>
      <div
        className={cn(
          "flex flex-col gap-3 rounded-md border bg-muted/40 p-3",
          selected && "ring-2 ring-ring/50"
        )}
      >
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ImageIcon className="size-4" />
          {labels.imagePlaceholder}
        </div>
        <UnderlineTabs value={mode} onValueChange={setMode}>
          <UnderlineTabsList aria-label={labels.imagePlaceholder}>
            {onUploadImage && (
              <UnderlineTabsTrigger value="upload">
                {labels.upload}
              </UnderlineTabsTrigger>
            )}
            <UnderlineTabsTrigger value="link">
              {labels.embedLink}
            </UnderlineTabsTrigger>
          </UnderlineTabsList>
        </UnderlineTabs>
        {mode === "upload" && onUploadImage ? (
          <label className="flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed bg-background text-sm hover:bg-accent">
            <UploadIcon className="size-4" />
            {state === "busy"
              ? labels.uploading
              : state === "failed"
                ? labels.uploadFailed
                : labels.upload}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={state === "busy"}
              onChange={(event) => upload(event.target.files?.[0])}
            />
          </label>
        ) : (
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              const value = String(
                new FormData(event.currentTarget).get("src") ?? ""
              )
              if (safeUrl(value)) updateAttributes({ src: value.trim() })
            }}
          >
            <input
              name="src"
              type="url"
              ref={selected ? (input) => input?.focus() : undefined}
              placeholder={labels.imageLinkPlaceholder}
              aria-label={labels.embedLink}
              className="h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            <button
              type="submit"
              className="h-9 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              {labels.embedLink}
            </button>
          </form>
        )}
      </div>
    </NodeViewWrapper>
  )
}

/** Block images with an upload or link placeholder when `src` is empty. */
export const ImageBlock = Image.extend({
  draggable: true,
  addNodeView() {
    return ReactNodeViewRenderer(ImageView)
  },
}).configure({ inline: false, allowBase64: true })

/** The languages of the code block's select, by Shiki grammar name. */
export const CODE_LANGUAGES = Object.keys(DOCS_LANGUAGES)

function CodeBlockView({ node, updateAttributes }: NodeViewProps) {
  const { labels, readOnly } = React.useContext(BlockEditorContext)
  const [copied, setCopied] = React.useState(false)
  const language = resolveLanguage(node.attrs.language ?? undefined) ?? ""
  return (
    <NodeViewWrapper
      id={node.attrs.id ?? undefined}
      className="group/code relative my-2 rounded-md bg-muted/60"
    >
      <div
        contentEditable={false}
        className="flex items-center justify-between gap-2 px-2 pt-1.5 text-xs text-muted-foreground"
      >
        {readOnly ? (
          <span className="px-1">{language || labels.plainText}</span>
        ) : (
          <select
            aria-label={labels.language}
            value={language}
            onChange={(event) =>
              updateAttributes({ language: event.target.value || null })
            }
            className="h-6 rounded bg-transparent px-1 outline-none hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <option value="">{labels.plainText}</option>
            {CODE_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        )}
        <button
          type="button"
          aria-label={labels.copyCode}
          title={labels.copyCode}
          onClick={async () => {
            await navigator.clipboard?.writeText(node.textContent)
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          }}
          className="flex h-6 items-center gap-1 rounded px-1.5 opacity-0 group-hover/code:opacity-100 hover:bg-foreground/5 focus-visible:opacity-100"
        >
          {copied ? (
            <CheckIcon className="size-3.5" />
          ) : (
            <CopyIcon className="size-3.5" />
          )}
          {copied ? labels.copied : null}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 pt-1 pb-3 font-mono text-[13px] leading-6 [&_span]:text-(--shiki-light) dark:[&_span]:text-(--shiki-dark)">
        <NodeViewContent<"code"> as="code" />
      </pre>
    </NodeViewWrapper>
  )
}

const shikiKey = new PluginKey<DecorationSet>("blockEditorShiki")
let highlighter: Promise<HighlighterCore> | undefined

function getHighlighter() {
  highlighter ??= Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
  ]).then(([{ createHighlighterCore }, { createJavaScriptRegexEngine }]) =>
    createHighlighterCore({
      themes: [
        import("shiki/themes/github-light.mjs"),
        import("shiki/themes/github-dark.mjs"),
      ],
      langs: [],
      engine: createJavaScriptRegexEngine({ forgiving: true }),
    })
  )
  highlighter.catch(() => (highlighter = undefined))
  return highlighter
}

/** Highlights code blocks with Shiki (both themes as CSS variables), loaded on demand. */
function shikiPlugin(name: string) {
  return new Plugin<DecorationSet>({
    key: shikiKey,
    state: {
      init: () => DecorationSet.empty,
      apply: (tr, set) => tr.getMeta(shikiKey) ?? set.map(tr.mapping, tr.doc),
    },
    props: {
      decorations: (state) => shikiKey.getState(state),
    },
    view(view) {
      let run = 0
      let timer: ReturnType<typeof setTimeout> | undefined
      const langsOf = (doc: PMNode) => {
        const langs = new Set<keyof typeof DOCS_LANGUAGES>()
        doc.descendants((node) => {
          if (node.type.name !== name) return true
          const lang = resolveLanguage(node.attrs.language ?? undefined)
          if (lang) langs.add(lang)
          return false
        })
        return langs
      }
      const highlight = async () => {
        const id = ++run
        const langs = langsOf(view.state.doc)
        if (
          !langs.size &&
          shikiKey.getState(view.state) === DecorationSet.empty
        )
          return
        const hl = await getHighlighter()
        const loaded = hl.getLoadedLanguages()
        await Promise.all(
          [...langs]
            .filter((lang) => !loaded.includes(lang))
            .map((lang) =>
              DOCS_LANGUAGES[lang]().then((m) => hl.loadLanguage(m))
            )
        )
        if (id !== run || view.isDestroyed) return
        const decorations: Decoration[] = []
        const ready = hl.getLoadedLanguages()
        view.state.doc.descendants((node, pos) => {
          if (node.type.name !== name) return true
          const lang = resolveLanguage(node.attrs.language ?? undefined)
          if (!lang || !ready.includes(lang)) return false
          const { tokens } = hl.codeToTokens(node.textContent, {
            lang,
            themes: { light: "github-light", dark: "github-dark" },
            defaultColor: false,
          })
          let offset = pos + 1
          for (const line of tokens) {
            for (const token of line) {
              const style = Object.entries(token.htmlStyle ?? {})
                .map(([key, value]) => `${key}:${value}`)
                .join(";")
              if (style && token.content.length) {
                decorations.push(
                  Decoration.inline(offset, offset + token.content.length, {
                    style,
                  })
                )
              }
              offset += token.content.length
            }
            offset += 1
          }
          return false
        })
        view.dispatch(
          view.state.tr
            .setMeta(
              shikiKey,
              DecorationSet.create(view.state.doc, decorations)
            )
            .setMeta("addToHistory", false)
        )
      }
      const schedule = () => {
        clearTimeout(timer)
        timer = setTimeout(() => void highlight(), 150)
      }
      schedule()
      return {
        update(next, previous) {
          if (!next.state.doc.eq(previous.doc)) schedule()
        },
        destroy() {
          clearTimeout(timer)
          run = -1
        },
      }
    },
  })
}

/** Code blocks with a language select, a copy button and Shiki highlighting. */
export const CodeBlockShiki = CodeBlock.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockView)
  },
  addProseMirrorPlugins() {
    return [...(this.parent?.() ?? []), shikiPlugin(this.name)]
  },
})

/** Page mentions (`@`): a chip with the page's icon and title. */
export function createPageMention(suggestion: MentionOptions["suggestion"]) {
  return Mention.extend({
    addAttributes() {
      return {
        ...this.parent?.(),
        icon: {
          default: null,
          parseHTML: (element) => element.getAttribute("data-icon"),
          renderHTML: (attributes) =>
            attributes.icon ? { "data-icon": attributes.icon } : {},
        },
      }
    },
  }).configure({
    suggestion,
    deleteTriggerWithBackspace: true,
    renderText: ({ node }) => node.attrs.label ?? "",
    renderHTML: ({ node }) => [
      "span",
      {
        "data-type": "mention",
        "data-id": node.attrs.id,
        "data-label": node.attrs.label,
        ...(node.attrs.icon ? { "data-icon": node.attrs.icon } : {}),
        class:
          "inline-flex cursor-pointer items-baseline gap-1 rounded px-0.5 font-medium underline decoration-foreground/20 underline-offset-4 hover:bg-foreground/5",
      },
      `${node.attrs.icon ?? "📄"} ${node.attrs.label ?? ""}`,
    ],
  })
}

/** A range of sibling blocks, from the position before the first to after the last. */
export interface BlockRange {
  from: number
  to: number
}

/** Parents whose children are blocks with their own handle. */
export const CONTAINERS = new Set(["doc", "column"])

export const blockSelectionKey = new PluginKey<BlockRange | null>(
  "blockEditorSelection"
)

/** The handle-level block around a position. */
export function blockAround(
  state: EditorState,
  pos: number
): BlockRange | null {
  const $pos = state.doc.resolve(pos)
  for (let depth = $pos.depth; depth > 0; depth--) {
    if (CONTAINERS.has($pos.node(depth - 1).type.name)) {
      return { from: $pos.before(depth), to: $pos.after(depth) }
    }
  }
  const node = state.doc.nodeAt(pos)
  return node ? { from: pos, to: pos + node.nodeSize } : null
}

/** The sibling range spanning two block ranges (it may grow to their common container). */
export function spanBlocks(
  state: EditorState,
  a: BlockRange,
  b: BlockRange
): BlockRange {
  const from = Math.min(a.from, b.from)
  const to = Math.max(a.to, b.to)
  const range = state.doc
    .resolve(from)
    .blockRange(state.doc.resolve(to), (node) => CONTAINERS.has(node.type.name))
  return range ? { from: range.start, to: range.end } : { from, to }
}

/** Selects whole blocks (highlighted), or clears the block selection with `null`. */
export function setBlockSelection(view: EditorView, range: BlockRange | null) {
  const { state } = view
  const tr = state.tr.setMeta(blockSelectionKey, range)
  if (range) {
    const node = state.doc.nodeAt(range.from)
    if (
      node &&
      range.to === range.from + node.nodeSize &&
      NodeSelection.isSelectable(node)
    ) {
      tr.setSelection(NodeSelection.create(state.doc, range.from))
    } else {
      tr.setSelection(
        TextSelection.between(
          state.doc.resolve(range.from),
          state.doc.resolve(range.to)
        )
      )
    }
  }
  view.dispatch(tr)
}

/** Deletes whole blocks. */
export function deleteBlocks(view: EditorView, range: BlockRange) {
  const tr = view.state.tr
    .delete(range.from, range.to)
    .setMeta(blockSelectionKey, null)
  tr.setSelection(
    TextSelection.near(
      tr.doc.resolve(Math.min(range.from, tr.doc.content.size))
    )
  )
  view.dispatch(tr.scrollIntoView())
  view.focus()
}

/** Copies blocks below themselves and selects the copies. */
export function duplicateBlocks(view: EditorView, range: BlockRange) {
  const content = view.state.doc.slice(range.from, range.to).content
  const tr = view.state.tr.insert(range.to, content)
  view.dispatch(
    tr.setMeta(blockSelectionKey, {
      from: range.to,
      to: range.to + content.size,
    })
  )
}

/**
 * Colours blocks: `"red"` the text, `"red-bg"` the background, `null` back to default. A
 * callout's background is its own colour.
 */
export function colorBlocks(
  view: EditorView,
  range: BlockRange,
  value: string | null
) {
  const { state } = view
  const tr = state.tr
  state.doc.nodesBetween(range.from, range.to, (node, pos) => {
    if (pos < range.from || pos + node.nodeSize > range.to) return true
    if (node.type.name === "callout" && value?.endsWith("-bg")) {
      tr.setNodeAttribute(pos, "color", value.slice(0, -3))
      return false
    }
    if (node.type.name === "callout" && value === null) {
      tr.setNodeAttribute(pos, "color", "gray")
    }
    if ("blockColor" in node.attrs) {
      tr.setNodeAttribute(pos, "blockColor", value)
      return false
    }
    return true
  })
  view.dispatch(tr.setMeta(blockSelectionKey, range))
}

/**
 * Selection of whole blocks: Escape selects the block at the cursor (again: its parent block),
 * Shift+↑/↓ extend it, Backspace or Delete remove it, ⌘D duplicates the block or the selection.
 * The selected blocks carry the `bk-selected` class.
 */
export const BlockSelection = Extension.create<{ isMenuOpen: () => boolean }>({
  name: "blockSelection",
  addOptions() {
    return { isMenuOpen: () => false }
  },
  addKeyboardShortcuts() {
    return {
      "Mod-d": ({ editor }) => {
        const pinned = blockSelectionKey.getState(editor.state)
        const range =
          pinned ?? blockAround(editor.state, editor.state.selection.from)
        if (!range) return false
        duplicateBlocks(editor.view, range)
        return true
      },
    }
  },
  addProseMirrorPlugins() {
    const options = this.options
    return [
      new Plugin<BlockRange | null>({
        key: blockSelectionKey,
        state: {
          init: () => null,
          apply(tr, value) {
            const meta = tr.getMeta(blockSelectionKey) as
              BlockRange | null | undefined
            if (meta !== undefined) return meta
            if (!value) return null
            if (tr.docChanged) {
              const from = tr.mapping.map(value.from, 1)
              const to = tr.mapping.map(value.to, -1)
              return from < to ? { from, to } : null
            }
            return tr.selectionSet ? null : value
          },
        },
        props: {
          decorations(state) {
            const range = blockSelectionKey.getState(state)
            if (!range) return null
            const decorations: Decoration[] = []
            state.doc.nodesBetween(range.from, range.to, (node, pos) => {
              if (pos < range.from || pos + node.nodeSize > range.to)
                return true
              decorations.push(
                Decoration.node(pos, pos + node.nodeSize, {
                  class: "bk-selected",
                })
              )
              return false
            })
            return DecorationSet.create(state.doc, decorations)
          },
          handleTextInput: (view) =>
            Boolean(blockSelectionKey.getState(view.state)),
          handleKeyDown(view, event) {
            const range = blockSelectionKey.getState(view.state)
            if (event.key === "Escape") {
              if (options.isMenuOpen()) return false
              if (!range) {
                const around = blockAround(
                  view.state,
                  view.state.selection.from
                )
                if (!around) return false
                setBlockSelection(view, around)
                return true
              }
              const $from = view.state.doc.resolve(range.from)
              setBlockSelection(
                view,
                $from.depth > 0
                  ? blockAround(view.state, $from.before($from.depth))
                  : null
              )
              return true
            }
            if (!range) return false
            if (event.key === "Backspace" || event.key === "Delete") {
              deleteBlocks(view, range)
              return true
            }
            if (
              event.shiftKey &&
              (event.key === "ArrowDown" || event.key === "ArrowUp")
            ) {
              const down = event.key === "ArrowDown"
              const $pos = view.state.doc.resolve(down ? range.to : range.from)
              const sibling = down ? $pos.nodeAfter : $pos.nodeBefore
              if (sibling) {
                setBlockSelection(
                  view,
                  down
                    ? { from: range.from, to: range.to + sibling.nodeSize }
                    : { from: range.from - sibling.nodeSize, to: range.to }
                )
              }
              return true
            }
            if (event.key === "Enter") {
              const tr = view.state.tr.setMeta(blockSelectionKey, null)
              tr.setSelection(TextSelection.near(tr.doc.resolve(range.to), -1))
              view.dispatch(tr)
              return true
            }
            return false
          },
        },
      }),
    ]
  },
})
