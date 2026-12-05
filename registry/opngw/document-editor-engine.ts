import { Extension, Node, type Editor } from "@tiptap/core"
import type { Node as PMNode } from "@tiptap/pm/model"
import {
  NodeSelection,
  Plugin,
  PluginKey,
  TextSelection,
  type EditorState,
} from "@tiptap/pm/state"
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view"

/* -------------------------------------------------------------------------------------------------
 * Units and page geometry
 * -----------------------------------------------------------------------------------------------*/

/** CSS pixels per point (96 dpi / 72 pt per inch). */
export const PX_PER_PT = 96 / 72

/** The supported sheet sizes. */
export type DocumentPageSize = "a4" | "letter"

/** Page margins in points (72 pt = 1 inch = 2.54 cm). */
export interface DocumentMargins {
  top: number
  right: number
  bottom: number
  left: number
}

/** Sheet sizes in CSS pixels, the `@page` size keyword and the ruler unit. */
export const PAGE_SIZES: Record<
  DocumentPageSize,
  { width: number; height: number; css: string; unit: "cm" | "in" }
> = {
  a4: {
    width: (210 * 96) / 25.4,
    height: (297 * 96) / 25.4,
    css: "A4",
    unit: "cm",
  },
  letter: { width: 816, height: 1056, css: "letter", unit: "in" },
}

/** Word's "Normal" margins: one inch on every side. */
export const DEFAULT_MARGINS: DocumentMargins = {
  top: 72,
  right: 72,
  bottom: 72,
  left: 72,
}

/** Space between two sheets on the desk, in CSS pixels. */
export const PAGE_GAP = 24

/* -------------------------------------------------------------------------------------------------
 * Block formatting: paragraph style, line spacing, indents
 * -----------------------------------------------------------------------------------------------*/

function pt(value: string | null | undefined): number {
  if (!value) return 0
  const n = parseFloat(value)
  if (!Number.isFinite(n)) return 0
  if (value.endsWith("px")) return Math.round(n / PX_PER_PT)
  if (value.endsWith("in")) return Math.round(n * 72)
  if (value.endsWith("cm")) return Math.round((n / 2.54) * 72)
  return Math.round(n)
}

/**
 * Paragraph-level formatting as attributes of paragraphs and headings: `lineHeight`, `indent`
 * (left, pt), `firstLineIndent` (pt, negative for a hanging indent) and `styleName` (`title` on
 * paragraphs). Also binds Tab / Shift-Tab to indent outside lists, tables and code.
 */
export const BlockFormat = Extension.create({
  name: "blockFormat",
  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading"],
        attributes: {
          lineHeight: {
            default: null,
            parseHTML: (el) => el.style.lineHeight || null,
            renderHTML: (attrs) =>
              attrs.lineHeight
                ? { style: `line-height: ${attrs.lineHeight}` }
                : {},
          },
          indent: {
            default: 0,
            parseHTML: (el) => pt(el.style.marginLeft),
            renderHTML: (attrs) =>
              attrs.indent ? { style: `margin-left: ${attrs.indent}pt` } : {},
          },
          firstLineIndent: {
            default: 0,
            parseHTML: (el) => pt(el.style.textIndent),
            renderHTML: (attrs) =>
              attrs.firstLineIndent
                ? { style: `text-indent: ${attrs.firstLineIndent}pt` }
                : {},
          },
        },
      },
      {
        types: ["paragraph"],
        attributes: {
          styleName: {
            default: null,
            parseHTML: (el) => el.getAttribute("data-style"),
            renderHTML: (attrs) =>
              attrs.styleName ? { "data-style": attrs.styleName } : {},
          },
        },
      },
    ]
  },
  addKeyboardShortcuts() {
    const blocked = () =>
      ["listItem", "taskItem", "table", "codeBlock"].some((name) =>
        this.editor.isActive(name)
      )
    return {
      Tab: () => (blocked() ? false : changeIndent(this.editor, 1)),
      "Shift-Tab": () => (blocked() ? false : changeIndent(this.editor, -1)),
      "Mod-1": () => setLineHeight(this.editor, "1"),
      "Mod-2": () => setLineHeight(this.editor, "2"),
      "Mod-5": () => setLineHeight(this.editor, "1.5"),
      "Mod-]": () => stepFontSize(this.editor, 1),
      "Mod-[": () => stepFontSize(this.editor, -1),
      "Mod-Shift->": () => stepFontSize(this.editor, 1),
      "Mod-Shift-<": () => stepFontSize(this.editor, -1),
      "Mod-\\": () => clearFormatting(this.editor),
    }
  },
})

/** One indent step: half an inch, like Word. */
export const INDENT_STEP = 36

/** Moves list items in or out, or changes the left indent of the selected paragraphs. */
export function changeIndent(editor: Editor, direction: 1 | -1): boolean {
  const item = editor.isActive("taskItem") ? "taskItem" : "listItem"
  if (editor.isActive(item)) {
    return direction > 0
      ? editor.chain().focus().sinkListItem(item).run()
      : editor.chain().focus().liftListItem(item).run()
  }
  return editor
    .chain()
    .focus()
    .command(({ tr, state }) => {
      const { from, to } = state.selection
      state.doc.nodesBetween(from, to, (node, pos) => {
        if (node.type.name !== "paragraph" && node.type.name !== "heading") {
          return true
        }
        const indent = Math.max(
          0,
          Math.min(
            432,
            ((node.attrs.indent as number) || 0) + direction * INDENT_STEP
          )
        )
        tr.setNodeMarkup(pos, undefined, { ...node.attrs, indent })
        return false
      })
      return true
    })
    .run()
}

/** Sets a paragraph-level attribute on every paragraph and heading in the selection. */
export function setBlockAttrs(
  editor: Editor,
  attrs: Record<string, unknown>,
  focus = true
): boolean {
  const chain = focus ? editor.chain().focus() : editor.chain()
  return chain
    .updateAttributes("paragraph", attrs)
    .updateAttributes("heading", attrs)
    .run()
}

/** Line spacing of the selected paragraphs (`"1"`, `"1.15"`, `"1.5"`, `"2"`). */
export function setLineHeight(editor: Editor, value: string | null): boolean {
  return setBlockAttrs(editor, { lineHeight: value })
}

/** Font sizes offered in the toolbar, in points. */
export const FONT_SIZES = [
  8, 9, 10, 10.5, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 60, 72,
]

/** Size in points of the font at the cursor, or `undefined` when it comes from the style. */
export function currentFontSize(editor: Editor): number | undefined {
  const size = editor.getAttributes("textStyle").fontSize as string | undefined
  return size ? pt(size) || parseFloat(size) : undefined
}

/** Grows or shrinks the font to the next size in {@link FONT_SIZES}. */
export function stepFontSize(
  editor: Editor,
  direction: 1 | -1,
  fallback = 11
): boolean {
  const current = currentFontSize(editor) ?? fallback
  const next =
    direction > 0
      ? FONT_SIZES.find((s) => s > current)
      : [...FONT_SIZES].reverse().find((s) => s < current)
  if (!next) return false
  return editor.chain().focus().setFontSize(`${next}pt`).run()
}

/** Word's "Clear all formatting": removes marks and resets the paragraphs to Normal. */
export function clearFormatting(editor: Editor): boolean {
  return editor
    .chain()
    .focus()
    .unsetAllMarks()
    .clearNodes()
    .unsetTextAlign()
    .updateAttributes("paragraph", {
      lineHeight: null,
      indent: 0,
      firstLineIndent: 0,
      styleName: null,
    })
    .run()
}

/* -------------------------------------------------------------------------------------------------
 * Manual page break
 * -----------------------------------------------------------------------------------------------*/

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    pageBreak: {
      /** Inserts a manual page break; the following content starts on a new page. */
      setPageBreak: () => ReturnType
    }
  }
}

/** A manual page break (⌘Enter / Ctrl+Enter). Saved as `<div data-page-break>`. */
export const PageBreak = Node.create<{ label: string }>({
  name: "pageBreak",
  addOptions() {
    return { label: "Page break" }
  },
  group: "block",
  atom: true,
  selectable: true,
  parseHTML() {
    return [{ tag: "div[data-page-break]" }]
  },
  renderHTML() {
    return [
      "div",
      {
        "data-page-break": "",
        "data-label": this.options.label,
        class: "doc-page-break",
      },
    ]
  },
  addCommands() {
    return {
      setPageBreak:
        () =>
        ({ chain, state }) => {
          const { selection } = state
          const current = chain()
          if (selection instanceof NodeSelection) {
            current.insertContentAt(selection.$to.pos, { type: this.name })
          } else {
            current.insertContent({ type: this.name })
          }
          return current
            .command(({ tr, dispatch }) => {
              if (!dispatch) return true
              const { $to } = tr.selection
              if ($to.nodeAfter?.isTextblock) {
                tr.setSelection(TextSelection.create(tr.doc, $to.pos + 1))
              } else if (!$to.nodeAfter) {
                const node = state.schema.nodes.paragraph.create()
                tr.insert($to.end(), node)
                tr.setSelection(TextSelection.create(tr.doc, $to.end() + 1))
              }
              tr.scrollIntoView()
              return true
            })
            .run()
        },
    }
  },
  addKeyboardShortcuts() {
    return { "Mod-Enter": () => this.editor.commands.setPageBreak() }
  },
})

/* -------------------------------------------------------------------------------------------------
 * Find and replace
 * -----------------------------------------------------------------------------------------------*/

/** The find state: query, options, matches and the active match. */
export interface FindState {
  query: string
  caseSensitive: boolean
  matches: { from: number; to: number }[]
  index: number
  decorations: DecorationSet
}

/** Plugin key of the find state; read it with `findKey.getState(editor.state)`. */
export const findKey = new PluginKey<FindState>("documentFind")

function search(doc: PMNode, query: string, caseSensitive: boolean) {
  const matches: { from: number; to: number }[] = []
  if (!query) return matches
  const needle = caseSensitive ? query : query.toLowerCase()
  doc.descendants((node, pos) => {
    if (!node.isTextblock) return true
    const raw = node.textBetween(0, node.content.size, undefined, "￼")
    const text = caseSensitive ? raw : raw.toLowerCase()
    let at = text.indexOf(needle)
    while (at !== -1) {
      matches.push({ from: pos + 1 + at, to: pos + 1 + at + needle.length })
      at = text.indexOf(needle, at + needle.length)
    }
    return false
  })
  return matches
}

function findDecorations(
  doc: PMNode,
  matches: FindState["matches"],
  index: number
) {
  return DecorationSet.create(
    doc,
    matches.map((m, i) =>
      Decoration.inline(m.from, m.to, {
        class:
          i === index ? "doc-find-match doc-find-active" : "doc-find-match",
      })
    )
  )
}

/** Highlights the matches of the find panel; see {@link setFind} and {@link findStep}. */
export const FindReplace = Extension.create({
  name: "findReplace",
  addProseMirrorPlugins() {
    return [
      new Plugin<FindState>({
        key: findKey,
        state: {
          init: () => ({
            query: "",
            caseSensitive: false,
            matches: [],
            index: 0,
            decorations: DecorationSet.empty,
          }),
          apply(tr, prev) {
            const meta = tr.getMeta(findKey) as
              | Partial<Pick<FindState, "query" | "caseSensitive" | "index">>
              | undefined
            if (!meta && !tr.docChanged) return prev
            const query = meta?.query ?? prev.query
            const caseSensitive = meta?.caseSensitive ?? prev.caseSensitive
            const matches = search(tr.doc, query, caseSensitive)
            let index = meta?.index ?? prev.index
            if (index >= matches.length) index = 0
            if (index < 0) index = Math.max(0, matches.length - 1)
            return {
              query,
              caseSensitive,
              matches,
              index,
              decorations: findDecorations(tr.doc, matches, index),
            }
          },
        },
        props: {
          decorations: (state) => findKey.getState(state)?.decorations,
        },
      }),
    ]
  },
})

/** Reads the find state of an editor. */
export function getFind(state: EditorState): FindState | undefined {
  return findKey.getState(state)
}

/** Sets the query and options; the first match at or after the cursor becomes active. */
export function setFind(
  editor: Editor,
  query: string,
  caseSensitive: boolean
): void {
  const matches = search(editor.state.doc, query, caseSensitive)
  const head = editor.state.selection.from
  const index = Math.max(
    0,
    matches.findIndex((m) => m.from >= head)
  )
  editor.view.dispatch(
    editor.state.tr.setMeta(findKey, { query, caseSensitive, index })
  )
}

/** Moves to the next (1) or previous (-1) match, selects it and scrolls it into view. */
export function findStep(editor: Editor, direction: 1 | -1): void {
  const find = getFind(editor.state)
  if (!find || find.matches.length === 0) return
  const count = find.matches.length
  const index = (find.index + direction + count) % count
  const match = find.matches[index]
  editor.view.dispatch(
    editor.state.tr
      .setMeta(findKey, { index })
      .setSelection(
        TextSelection.create(editor.state.doc, match.from, match.to)
      )
      .scrollIntoView()
  )
  // The find field keeps the focus, so scroll the match into view ourselves.
  const { node } = editor.view.domAtPos(match.from)
  const el = node instanceof Element ? node : node.parentElement
  el?.scrollIntoView({ block: "center", inline: "nearest" })
}

/** Replaces the active match and moves on to the next one. */
export function replaceCurrent(editor: Editor, replacement: string): void {
  const find = getFind(editor.state)
  const match = find?.matches[find.index]
  if (!find || !match) return
  const tr = editor.state.tr
  if (replacement) tr.insertText(replacement, match.from, match.to)
  else tr.delete(match.from, match.to)
  tr.setMeta(findKey, { index: find.index })
  editor.view.dispatch(tr)
}

/** Replaces every match in one undo step; returns the number of replacements. */
export function replaceAll(editor: Editor, replacement: string): number {
  const find = getFind(editor.state)
  if (!find || find.matches.length === 0) return 0
  const tr = editor.state.tr
  for (const match of [...find.matches].reverse()) {
    if (replacement) tr.insertText(replacement, match.from, match.to)
    else tr.delete(match.from, match.to)
  }
  editor.view.dispatch(tr)
  return find.matches.length
}

/* -------------------------------------------------------------------------------------------------
 * Pagination
 * -----------------------------------------------------------------------------------------------*/

/** Plugin key of the page-break spacer decorations. */
export const paginationKey = new PluginKey<DecorationSet>("documentPagination")

/** Holds the spacer widgets that push content onto the next sheet. */
export const Pagination = Extension.create({
  name: "pagination",
  addProseMirrorPlugins() {
    return [
      new Plugin<DecorationSet>({
        key: paginationKey,
        state: {
          init: () => DecorationSet.empty,
          apply(tr, set) {
            const next = tr.getMeta(paginationKey) as DecorationSet | undefined
            return next ?? set.map(tr.mapping, tr.doc)
          },
        },
        props: { decorations: (state) => paginationKey.getState(state) },
      }),
    ]
  },
})

/** The page geometry pagination works with, in unscaled CSS pixels. */
export interface PageLayout {
  pageHeight: number
  marginTop: number
  marginBottom: number
  gap: number
}

/** Reads the geometry from the `data-*` attributes of the page stack around the editor. */
export function readLayout(view: EditorView): PageLayout | undefined {
  const stack = view.dom.closest<HTMLElement>("[data-doc-stack]")
  if (!stack) return undefined
  const d = stack.dataset
  return {
    pageHeight: Number(d.pageHeight),
    marginTop: Number(d.marginTop),
    marginBottom: Number(d.marginBottom),
    gap: Number(d.gap),
  }
}

interface Spacer {
  pos: number
  height: number
  kind: "block" | "inline" | "row"
  /** Paper above the gap (inline spacers paint it over block backgrounds). */
  paper: number
  /** Columns of the table a row spacer sits in. */
  columns?: number
}

const CONTAINERS = new Set([
  "bulletList",
  "orderedList",
  "taskList",
  "listItem",
  "taskItem",
  "blockquote",
])
const SPLITTABLE = new Set(["paragraph", "codeBlock"])

interface Line {
  top: number
  bottom: number
  /** Client coordinates of the line's first box, for `posAtCoords`. */
  x: number
  y: number
}

/**
 * Lays the document out on sheets: removes the old spacers, measures the natural layout and
 * inserts widget spacers that push blocks, list items, table rows or single lines of a paragraph
 * onto the next sheet. Widow and orphan control (two lines) and "keep with next" for headings are
 * applied. Returns the number of pages.
 */
export function paginate(view: EditorView): number | undefined {
  const layout = readLayout(view)
  if (!layout || !layout.pageHeight || view.isDestroyed) return undefined
  const { pageHeight, marginTop, marginBottom, gap } = layout
  const content = pageHeight - marginTop - marginBottom
  const stride = pageHeight + gap

  view.dispatch(
    view.state.tr
      .setMeta(paginationKey, DecorationSet.empty)
      .setMeta("addToHistory", false)
  )

  const root = view.dom
  const rootRect = root.getBoundingClientRect()
  const scale = root.offsetWidth ? rootRect.width / root.offsetWidth : 1
  const y = (clientY: number) => (clientY - rootRect.top) / scale

  const spacers: Spacer[] = []
  let shift = 0
  const pageOf = (top: number) => Math.floor((top + marginTop + 0.5) / stride)
  const pageStart = (page: number) => page * stride
  const pageEnd = (page: number) => page * stride + content
  const atPageTop = (top: number) => top <= pageStart(pageOf(top)) + 1

  const push = (
    pos: number,
    top: number,
    kind: Spacer["kind"],
    columns?: number
  ) => {
    const page = pageOf(top)
    const height = pageStart(page + 1) - top
    if (height <= 0) return
    spacers.push({
      pos,
      height,
      kind,
      paper: Math.max(0, pageEnd(page) + marginBottom - top),
      columns,
    })
    shift += height
  }

  const box = (el: Element) => {
    const r = el.getBoundingClientRect()
    return { top: y(r.top), bottom: y(r.bottom) }
  }

  const lines = (el: HTMLElement): Line[] => {
    const range = document.createRange()
    range.selectNodeContents(el)
    const rects = Array.from(range.getClientRects())
      .filter((r) => r.height > 0)
      .sort((a, b) => a.top - b.top || a.left - b.left)
    const out: (Line & { rTop: number; rBottom: number; left: number })[] = []
    for (const r of rects) {
      const last = out[out.length - 1]
      const mid = y((r.top + r.bottom) / 2)
      if (last && mid >= last.rTop && mid <= last.rBottom) {
        last.rTop = Math.min(last.rTop, y(r.top))
        last.rBottom = Math.max(last.rBottom, y(r.bottom))
        if (r.left < last.left) {
          last.left = r.left
          last.x = r.left + 1
          last.y = (r.top + r.bottom) / 2
        }
      } else {
        out.push({
          top: 0,
          bottom: 0,
          rTop: y(r.top),
          rBottom: y(r.bottom),
          left: r.left,
          x: r.left + 1,
          y: (r.top + r.bottom) / 2,
        })
      }
    }
    const outer = box(el)
    const style = getComputedStyle(el)
    const padTop =
      parseFloat(style.paddingTop) + parseFloat(style.borderTopWidth)
    const padBottom =
      parseFloat(style.paddingBottom) + parseFloat(style.borderBottomWidth)
    out.forEach((line, i) => {
      line.top =
        i === 0 ? outer.top + padTop : (out[i - 1].rBottom + line.rTop) / 2
      line.bottom =
        i === out.length - 1
          ? outer.bottom - padBottom
          : (line.rBottom + out[i + 1].rTop) / 2
    })
    return out
  }

  const dom = (pos: number) => {
    const el = view.nodeDOM(pos)
    return el instanceof HTMLElement ? el : undefined
  }

  /** Natural bottom of the smallest piece of a node that may end a page. */
  const firstChunk = (node: PMNode, pos: number, el: HTMLElement): number => {
    const name = node.type.name
    if (SPLITTABLE.has(name)) {
      const ls = lines(el)
      return ls.length >= 4 ? ls[1].bottom : box(el).bottom
    }
    if (CONTAINERS.has(name) && node.firstChild) {
      const child = dom(pos + 1)
      if (child) return firstChunk(node.firstChild, pos + 1, child)
    }
    if (name === "table") {
      const rows = el.querySelectorAll("tr")
      const row = rows[Math.min(1, rows.length - 1)]
      if (row) return box(row).bottom
    }
    return box(el).bottom
  }

  const splitLines = (pos: number, el: HTMLElement) => {
    const ls = lines(el)
    let i = 0
    while (i < ls.length) {
      const page = pageOf(ls[i].top + shift)
      let k = i
      while (k < ls.length && ls[k].bottom + shift <= pageEnd(page) + 0.5) k++
      if (k >= ls.length) return
      if (ls.length - k < 2 && k - 1 - i >= 2) k -= 1
      if (k === i) return
      const hit = view.posAtCoords({ left: ls[k].x, top: ls[k].y })
      if (
        !hit ||
        hit.pos <= pos + 1 ||
        hit.pos >= pos + view.state.doc.nodeAt(pos)!.nodeSize - 1
      ) {
        return
      }
      push(hit.pos, ls[k].top + shift, "inline")
      i = k
    }
  }

  const rows = (node: PMNode, pos: number) => {
    let columns = 0
    node.firstChild?.forEach((cell) => {
      columns += (cell.attrs.colspan as number) || 1
    })
    // `pos` is where the table's content (its rows) starts.
    node.forEach((row, offset, index) => {
      const rowPos = pos + offset
      const el = dom(rowPos)
      if (!el) return
      const b = box(el)
      const top = b.top + shift
      if (b.bottom + shift <= pageEnd(pageOf(top)) + 0.5) return
      if (index === 0 || atPageTop(top)) return
      push(rowPos, top, "row", columns)
    })
  }

  const hasBreak = (node: PMNode) => {
    let found = false
    node.descendants((child) => {
      if (child.type.name === "pageBreak") found = true
      return !found
    })
    return found
  }

  /** Lays out the children of `parent`; returns whether a page break is still pending. */
  const flow = (parent: PMNode, start: number, pending = false): boolean => {
    let forceNext = pending
    let previous: { node: PMNode; pos: number; top: number } | undefined
    parent.forEach((node, offset) => {
      const pos = start + offset
      const el = dom(pos)
      if (!el) return
      let b = box(el)
      let top = b.top + shift
      if (forceNext) {
        forceNext = false
        if (!atPageTop(top)) push(pos, top, "block")
        top = b.top + shift
      }
      if (node.type.name === "pageBreak") {
        forceNext = true
        previous = undefined
        return
      }
      const fits = () =>
        b.bottom + shift <= pageEnd(pageOf(b.top + shift)) + 0.5
      const name = node.type.name
      if (CONTAINERS.has(name) && hasBreak(node)) {
        // A manual break inside a list or quote: lay out its children one by one.
        forceNext = flow(node, pos + 1)
      } else if (!fits()) {
        const chunkFits =
          firstChunk(node, pos, el) + shift <= pageEnd(pageOf(top)) + 0.5
        if (!chunkFits && !atPageTop(top)) {
          // Keep a heading together with the block that follows it.
          if (
            previous &&
            previous.node.type.name === "heading" &&
            pageOf(previous.top) === pageOf(top) &&
            !atPageTop(previous.top)
          ) {
            push(previous.pos, previous.top, "block")
          } else {
            push(pos, top, "block")
          }
          b = box(el)
        }
        if (!fits()) {
          if (SPLITTABLE.has(name)) splitLines(pos, el)
          else if (CONTAINERS.has(name)) flow(node, pos + 1)
          else if (name === "table") rows(node, pos + 1)
        }
      }
      previous = { node, pos, top: b.top + shift }
    })
    return forceNext
  }

  flow(view.state.doc, 0)

  const last = root.lastElementChild
  const end = last ? box(last).bottom + shift : 0
  const pages = Math.max(1, pageOf(Math.max(0, end - 1)) + 1)

  const decorations = DecorationSet.create(
    view.state.doc,
    spacers.map((s) =>
      Decoration.widget(s.pos, () => spacerDom(s, gap), {
        side: -1,
        ignoreSelection: true,
        key: `pg-${s.kind}-${s.pos}-${s.height.toFixed(1)}`,
      })
    )
  )
  view.dispatch(
    view.state.tr
      .setMeta(paginationKey, decorations)
      .setMeta("addToHistory", false)
  )
  return pages
}

/**
 * A spacer: its height is `calc(<px without gap> + var(--doc-gap))`, so the print clone (gap 0)
 * keeps every line on the same sheet without new measurements.
 */
function spacerDom(s: Spacer, gap: number): HTMLElement {
  const base = s.height - gap
  const height = `calc(${base.toFixed(2)}px + var(--doc-gap))`
  const paper = `${s.paper.toFixed(2)}px`
  if (s.kind === "row") {
    const tr = document.createElement("tr")
    tr.className = "doc-page-spacer"
    tr.setAttribute("contenteditable", "false")
    const td = document.createElement("td")
    td.colSpan = s.columns || 1
    td.style.height = height
    tr.appendChild(td)
    return tr
  }
  const el = document.createElement(s.kind === "inline" ? "span" : "div")
  el.className = "doc-page-spacer"
  el.setAttribute("contenteditable", "false")
  el.setAttribute("aria-hidden", "true")
  el.style.display = "block"
  el.style.height = height
  if (s.kind === "inline") {
    // Inside code blocks the spacer paints paper, desk and paper again, so the block's
    // background stops at the page edge.
    const top = `calc(${paper} + var(--doc-gap))`
    el.style.setProperty(
      "--doc-spacer-paint",
      `linear-gradient(to bottom, var(--doc-paper) 0 ${paper}, var(--doc-desk) ${paper} ${top}, var(--doc-paper) ${top})`
    )
  }
  return el
}

const scheduled = new WeakMap<EditorView, number>()
const measured = new WeakMap<EditorView, string>()

function size(view: EditorView) {
  return `${view.dom.offsetWidth}x${view.dom.offsetHeight}`
}

/**
 * Whether the editor's size differs from the size after the last pagination (so a resize
 * observer can ignore the resize that the spacers themselves caused).
 */
export function needsPagination(view: EditorView): boolean {
  return measured.get(view) !== size(view)
}

/**
 * Schedules {@link paginate} for the next animation frame (once per frame) and reports the page
 * count. Pagination waits while an IME composition is running.
 */
export function schedulePagination(
  view: EditorView,
  onPages: (pages: number) => void
): void {
  if (scheduled.has(view)) return
  scheduled.set(
    view,
    requestAnimationFrame(() => {
      scheduled.delete(view)
      if (view.isDestroyed) return
      if (view.composing) {
        schedulePagination(view, onPages)
        return
      }
      const pages = paginate(view)
      measured.set(view, size(view))
      if (pages !== undefined) onPages(pages)
    })
  )
}

/* -------------------------------------------------------------------------------------------------
 * Printing
 * -----------------------------------------------------------------------------------------------*/

const stacks = new Set<HTMLElement>()
let requested: HTMLElement | null = null
let lastUsed: HTMLElement | null = null
let clone: HTMLElement | null = null

function chosenStack(): HTMLElement | undefined {
  if (requested && stacks.has(requested)) return requested
  if (lastUsed && stacks.has(lastUsed)) return lastUsed
  return [...stacks].find((s) => s.isConnected)
}

/**
 * Builds the print copy of a page stack: one exact-size box per sheet that shows its slice of the
 * text flow (laid out without the desk gap), with its header and footer, in light paper colours.
 */
export function buildPrintClone(stack: HTMLElement): HTMLElement {
  const d = stack.dataset
  const pageWidth = Number(d.pageWidth)
  const pageHeight = Number(d.pageHeight)
  const marginTop = Number(d.marginTop)
  const marginLeft = Number(d.marginLeft)
  const contentWidth = Number(d.contentWidth)
  const pages = Number(d.pages) || 1
  const flow = stack.querySelector<HTMLElement>(".ProseMirror")
  const wrapper = document.createElement("div")
  wrapper.className = "opngw-doc-print"
  for (const name of Array.from(stack.style)) {
    if (name.startsWith("--")) {
      wrapper.style.setProperty(name, stack.style.getPropertyValue(name))
    }
  }
  wrapper.style.setProperty("--doc-gap", "0px")
  wrapper.setAttribute("data-page-theme", "light")
  const page = document.createElement("style")
  page.textContent = `@page { size: ${d.pageCss}; margin: 0 }`
  wrapper.appendChild(page)
  for (let i = 0; i < pages; i++) {
    const sheet = document.createElement("div")
    sheet.className = "doc-print-page doc-paper"
    sheet.style.width = `${pageWidth}px`
    sheet.style.height = `${pageHeight - 1}px`
    if (flow) {
      const part = document.createElement("div")
      part.className = "doc-flow"
      part.style.position = "absolute"
      part.style.top = `${marginTop - i * pageHeight}px`
      part.style.left = `${marginLeft}px`
      part.style.width = `${contentWidth}px`
      const copy = flow.cloneNode(true) as HTMLElement
      copy.removeAttribute("contenteditable")
      part.appendChild(copy)
      sheet.appendChild(part)
    }
    const screen = stack.querySelector(`[data-sheet-overlay="${i}"]`)
    screen
      ?.querySelectorAll(".doc-sheet-header, .doc-sheet-footer")
      .forEach((part) => sheet.appendChild(part.cloneNode(true)))
    wrapper.appendChild(sheet)
  }
  return wrapper
}

function beforePrint() {
  const stack = chosenStack()
  if (!stack) return
  clone?.remove()
  clone = buildPrintClone(stack)
  document.body.appendChild(clone)
}

function afterPrint() {
  clone?.remove()
  clone = null
  requested = null
}

/**
 * Registers a page stack for printing (`window.print()` or the browser's print command prints the
 * stack that was used last). Returns the cleanup.
 */
export function registerPrintStack(stack: HTMLElement): () => void {
  if (stacks.size === 0) {
    window.addEventListener("beforeprint", beforePrint)
    window.addEventListener("afterprint", afterPrint)
  }
  stacks.add(stack)
  const mark = () => {
    lastUsed = stack
  }
  stack.addEventListener("pointerdown", mark)
  stack.addEventListener("focusin", mark)
  return () => {
    stack.removeEventListener("pointerdown", mark)
    stack.removeEventListener("focusin", mark)
    stacks.delete(stack)
    if (lastUsed === stack) lastUsed = null
    if (stacks.size === 0) {
      window.removeEventListener("beforeprint", beforePrint)
      window.removeEventListener("afterprint", afterPrint)
    }
  }
}

/** Prints the given stack through `window.print()`. */
export function printStack(stack: HTMLElement): void {
  requested = stack
  window.print()
}

/* -------------------------------------------------------------------------------------------------
 * Styles of the sheets and the text on them
 * -----------------------------------------------------------------------------------------------*/

/** The stylesheet of the paper, the text styles on it and the print rules. */
export const DOCUMENT_EDITOR_CSS = `
.doc-stack{color-scheme:light;--doc-paper:#fff;--doc-ink:#1f1f1f;--doc-muted:#5f6368;--doc-rule:#c4c7c5;--doc-code:#f3f4f6;--doc-th:#f3f4f6;--doc-link:#1155cc;--doc-select:rgba(66,133,244,.18);--doc-find:#fde68a;--doc-find-active:#f59e0b}
.doc-stack[data-page-theme=dark]{color-scheme:dark;--doc-paper:#1e1f22;--doc-ink:#e3e3e3;--doc-muted:#a3a3a3;--doc-rule:#4b4d52;--doc-code:#2b2d31;--doc-th:#2b2d31;--doc-link:#8ab4f8;--doc-select:rgba(138,180,248,.28);--doc-find:#854d0e;--doc-find-active:#b45309}
.opngw-doc-print{color-scheme:light;--doc-paper:#fff;--doc-ink:#1f1f1f;--doc-muted:#5f6368;--doc-rule:#c4c7c5;--doc-code:#f3f4f6;--doc-th:#f3f4f6;--doc-link:#1155cc}
.doc-paper{background:var(--doc-paper);color:var(--doc-ink)}
.doc-flow .ProseMirror{display:flex;flex-direction:column;outline:none;font-family:var(--doc-font);font-size:var(--doc-size);line-height:1.15;color:var(--doc-ink);caret-color:var(--doc-ink);overflow-wrap:break-word;word-break:normal;white-space:pre-wrap;font-variant-ligatures:none;min-height:var(--doc-content-h)}
.doc-flow .ProseMirror>*{flex:none;min-width:0}
.doc-flow .ProseMirror>:first-child{margin-top:0}
.doc-flow .ProseMirror ::selection{background:var(--doc-select)}
.doc-flow .ProseMirror p{margin:0 0 8pt}
.doc-flow .ProseMirror p[data-style=title]{font-size:26pt;line-height:1.1;margin:0 0 6pt;letter-spacing:-.01em}
.doc-flow .ProseMirror h1{font-size:20pt;font-weight:600;line-height:1.2;margin:16pt 0 6pt}
.doc-flow .ProseMirror h2{font-size:16pt;font-weight:600;line-height:1.25;margin:14pt 0 4pt}
.doc-flow .ProseMirror h3{font-size:13pt;font-weight:600;line-height:1.3;margin:12pt 0 4pt;color:var(--doc-muted)}
.doc-flow .ProseMirror blockquote{margin:6pt 36pt 10pt;font-style:italic;color:var(--doc-muted)}
.doc-flow .ProseMirror blockquote p{margin:0 0 4pt}
.doc-flow .ProseMirror pre{margin:0 0 8pt;padding:6pt 8pt;background:var(--doc-code);border-radius:3px;font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:.85em;line-height:1.45;white-space:pre-wrap}
.doc-flow .ProseMirror code{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:.9em}
.doc-flow .ProseMirror :not(pre)>code{background:var(--doc-code);border-radius:2px;padding:0 2px}
.doc-flow .ProseMirror a{color:var(--doc-link);text-decoration:underline}
.doc-flow .ProseMirror ul,.doc-flow .ProseMirror ol{margin:0 0 8pt;padding-left:24pt}
.doc-flow .ProseMirror ul{list-style:disc}
.doc-flow .ProseMirror ol{list-style:decimal}
.doc-flow .ProseMirror ul ul{list-style:circle}
.doc-flow .ProseMirror ul ul ul{list-style:square}
.doc-flow .ProseMirror ol ol{list-style:lower-alpha}
.doc-flow .ProseMirror li{margin:0 0 2pt}
.doc-flow .ProseMirror li>p{margin:0}
.doc-flow .ProseMirror li>ul,.doc-flow .ProseMirror li>ol{margin:2pt 0 0}
.doc-flow .ProseMirror ul[data-type=taskList]{list-style:none;padding-left:4pt}
.doc-flow .ProseMirror ul[data-type=taskList] li{display:flex;gap:6pt;align-items:flex-start}
.doc-flow .ProseMirror ul[data-type=taskList] li>label{flex:none;user-select:none;margin-top:.15em}
.doc-flow .ProseMirror ul[data-type=taskList] li>div{flex:1;min-width:0}
.doc-flow .ProseMirror ul[data-type=taskList] li[data-checked=true]>div{text-decoration:line-through;color:var(--doc-muted)}
.doc-flow .ProseMirror ul[data-type=taskList] input{accent-color:var(--doc-link);width:.9em;height:.9em}
.doc-flow .ProseMirror hr{border:0;border-top:1px solid var(--doc-rule);margin:10pt 0}
.doc-flow .ProseMirror hr.ProseMirror-selectednode,.doc-flow .ProseMirror img.ProseMirror-selectednode,.doc-flow .ProseMirror .doc-page-break.ProseMirror-selectednode{outline:2px solid var(--doc-link);outline-offset:2px}
.doc-flow .ProseMirror img{display:block;align-self:flex-start;max-width:100%;max-height:var(--doc-content-h);height:auto;margin:0 0 8pt}
.doc-flow .ProseMirror .tableWrapper{margin:0 0 10pt;overflow-x:auto}
.doc-flow .ProseMirror table{border-collapse:collapse;table-layout:fixed;width:100%;margin:0}
.doc-flow .ProseMirror td,.doc-flow .ProseMirror th{border:1px solid var(--doc-rule);padding:3pt 6pt;vertical-align:top;position:relative;min-width:2em}
.doc-flow .ProseMirror th{background:var(--doc-th);font-weight:600;text-align:left}
.doc-flow .ProseMirror td>p,.doc-flow .ProseMirror th>p{margin:0}
.doc-flow .ProseMirror .selectedCell::after{content:"";position:absolute;inset:0;background:var(--doc-select);pointer-events:none}
.doc-flow .ProseMirror pre .doc-page-spacer{background:var(--doc-spacer-paint)}
.doc-flow .ProseMirror tr.doc-page-spacer td{border:0;padding:0;background:transparent}
.doc-flow .ProseMirror sub,.doc-flow .ProseMirror sup{font-size:.75em;line-height:0}
.doc-flow .ProseMirror mark{color:inherit;padding:0;border-radius:1px}
.doc-flow .ProseMirror .doc-page-break{height:0;position:relative;margin:0;border:0}
.doc-flow .ProseMirror .doc-page-break::after{content:attr(data-label);position:absolute;left:0;right:0;top:4px;border-top:1px dashed var(--doc-rule);padding-top:2px;text-align:center;font:500 9px/1.2 ui-sans-serif,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--doc-muted)}
.doc-flow .ProseMirror .doc-find-match{background:var(--doc-find);border-radius:1px}
.doc-flow .ProseMirror .doc-find-active{background:var(--doc-find-active)}
.doc-flow .ProseMirror p.is-editor-empty:first-child::before{content:attr(data-placeholder);float:left;height:0;pointer-events:none;color:var(--doc-muted);opacity:.7}
.doc-flow .ProseMirror .ProseMirror-gapcursor{position:relative}
.doc-flow .ProseMirror .ProseMirror-gapcursor:after{content:"";display:block;position:absolute;top:-2px;width:20px;border-top:1px solid var(--doc-ink);animation:doc-blink 1.1s steps(2,start) infinite}
@keyframes doc-blink{to{visibility:hidden}}
.doc-sheet-header,.doc-sheet-footer{position:absolute;display:flex;align-items:center;justify-content:space-between;gap:12px;font:9pt/1.3 var(--doc-font);color:var(--doc-muted);pointer-events:none;white-space:nowrap;overflow:hidden}
.doc-sheet-header>*,.doc-sheet-footer>*{min-width:0;overflow:hidden;text-overflow:ellipsis}
@media screen{.opngw-doc-print{display:none}}
@media print{
  body>*:not(.opngw-doc-print){display:none!important}
  html,body{background:#fff!important;margin:0!important;padding:0!important}
  .opngw-doc-print{display:block;position:static;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .doc-print-page{position:relative;overflow:hidden;break-after:page;page-break-after:always;box-shadow:none}
  .doc-print-page:last-child{break-after:auto;page-break-after:auto}
  .opngw-doc-print .doc-page-break::after,.opngw-doc-print .doc-find-match{content:none;background:none}
  .opngw-doc-print .ProseMirror ::selection{background:transparent}
}
`
