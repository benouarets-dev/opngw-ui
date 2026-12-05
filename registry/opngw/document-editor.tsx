"use client"

import type { Editor, JSONContent } from "@tiptap/core"
import Highlight from "@tiptap/extension-highlight"
import Image from "@tiptap/extension-image"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import Subscript from "@tiptap/extension-subscript"
import Superscript from "@tiptap/extension-superscript"
import { TableKit } from "@tiptap/extension-table"
import TextAlign from "@tiptap/extension-text-align"
import { TextStyleKit } from "@tiptap/extension-text-style"
import {
  CharacterCount,
  Placeholder,
  type CharacterCountStorage,
} from "@tiptap/extensions"
import { EditorContent, useEditor, useEditorState } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import {
  BaselineIcon,
  BetweenHorizontalEndIcon,
  BetweenHorizontalStartIcon,
  BetweenVerticalEndIcon,
  BetweenVerticalStartIcon,
  BoldIcon,
  CaseSensitiveIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  FileDownIcon,
  FileTextIcon,
  HighlighterIcon,
  ImageIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListIndentDecreaseIcon,
  ListIndentIncreaseIcon,
  ListOrderedIcon,
  ListTodoIcon,
  MinusIcon,
  MoonIcon,
  PlusIcon,
  PrinterIcon,
  Redo2Icon,
  RemoveFormattingIcon,
  ReplaceIcon,
  RulerIcon,
  SearchIcon,
  SeparatorHorizontalIcon,
  StrikethroughIcon,
  SubscriptIcon,
  SunIcon,
  SuperscriptIcon,
  TableCellsMergeIcon,
  TableCellsSplitIcon,
  TableIcon,
  TextAlignCenterIcon,
  TextAlignEndIcon,
  TextAlignJustifyIcon,
  TextAlignStartIcon,
  Trash2Icon,
  UnderlineIcon,
  Undo2Icon,
  UploadIcon,
  WrapTextIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  BlockFormat,
  changeIndent,
  clearFormatting,
  currentFontSize,
  DEFAULT_MARGINS,
  DOCUMENT_EDITOR_CSS,
  FindReplace,
  findStep,
  FONT_SIZES,
  getFind,
  needsPagination,
  PAGE_GAP,
  PAGE_SIZES,
  PageBreak,
  Pagination,
  printStack,
  PX_PER_PT,
  registerPrintStack,
  replaceAll,
  replaceCurrent,
  schedulePagination,
  setBlockAttrs,
  setFind,
  setLineHeight,
  type DocumentMargins,
  type DocumentPageSize,
} from "@/components/opngw/document-editor-engine"
import {
  Ribbon,
  type RibbonAction,
  type RibbonGroup,
} from "@/components/opngw/document-editor-ribbon"
import { DocumentRuler } from "@/components/opngw/document-editor-ruler"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { cn } from "@/lib/utils"

export type { DocumentMargins, DocumentPageSize }

/** Every visible string of the document editor. */
export interface DocumentEditorLabels {
  toolbar: string
  more: string
  document: string
  placeholder: string
  groupHistory: string
  groupFont: string
  groupFormat: string
  groupParagraph: string
  groupLists: string
  groupInsert: string
  groupTools: string
  groupLayout: string
  undo: string
  redo: string
  style: string
  styleNormal: string
  styleTitle: string
  styleHeading1: string
  styleHeading2: string
  styleHeading3: string
  styleQuote: string
  styleCode: string
  font: string
  fontDefault: string
  fontSize: string
  bold: string
  italic: string
  underline: string
  strike: string
  subscript: string
  superscript: string
  clearFormatting: string
  textColor: string
  colorAutomatic: string
  highlight: string
  highlightNone: string
  alignLeft: string
  alignCenter: string
  alignRight: string
  justify: string
  lineSpacing: string
  spacingSingle: string
  spacingDouble: string
  bulletList: string
  numberedList: string
  taskList: string
  indent: string
  outdent: string
  link: string
  image: string
  table: string
  insertTable: string
  addRowAbove: string
  addRowBelow: string
  deleteRow: string
  addColumnLeft: string
  addColumnRight: string
  deleteColumn: string
  mergeCells: string
  splitCell: string
  headerRow: string
  deleteTable: string
  horizontalRule: string
  pageBreak: string
  find: string
  replace: string
  findPlaceholder: string
  replacePlaceholder: string
  replaceAll: string
  matchCase: string
  previousMatch: string
  nextMatch: string
  showReplace: string
  closeFind: string
  /** `{index}` and `{count}` are replaced. */
  matches: string
  noMatches: string
  print: string
  exportPdf: string
  pageSize: string
  pageSizeA4: string
  pageSizeLetter: string
  margins: string
  marginsNormal: string
  marginsNarrow: string
  marginsModerate: string
  marginsWide: string
  pageColor: string
  pageLight: string
  pageDark: string
  ruler: string
  leftMargin: string
  rightMargin: string
  leftIndent: string
  firstLineIndent: string
  /** Status bar; `{page}` and `{pages}` are replaced. */
  pageOf: string
  /** `{count}` is replaced. */
  words: string
  /** `{count}` is replaced. */
  characters: string
  zoom: string
  zoomIn: string
  zoomOut: string
  fitWidth: string
  /** The default footer; `{page}` and `{pages}` are replaced. */
  pageNumber: string
  linkTitle: string
  linkDescription: string
  linkUrl: string
  linkApply: string
  linkRemove: string
  cancel: string
  imageTitle: string
  imageDescription: string
  imageUrl: string
  imageAlt: string
  imageInsert: string
  imageUpload: string
  uploading: string
  uploadFailed: string
}

/** English defaults of {@link DocumentEditorLabels}. */
export const DOCUMENT_EDITOR_LABELS: DocumentEditorLabels = {
  toolbar: "Formatting",
  more: "More",
  document: "Document",
  placeholder: "Start typing…",
  groupHistory: "History",
  groupFont: "Font",
  groupFormat: "Format",
  groupParagraph: "Paragraph",
  groupLists: "Lists",
  groupInsert: "Insert",
  groupTools: "Tools",
  groupLayout: "Layout",
  undo: "Undo",
  redo: "Redo",
  style: "Paragraph style",
  styleNormal: "Normal",
  styleTitle: "Title",
  styleHeading1: "Heading 1",
  styleHeading2: "Heading 2",
  styleHeading3: "Heading 3",
  styleQuote: "Quote",
  styleCode: "Code",
  font: "Font",
  fontDefault: "Default",
  fontSize: "Font size",
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strike: "Strikethrough",
  subscript: "Subscript",
  superscript: "Superscript",
  clearFormatting: "Clear formatting",
  textColor: "Text color",
  colorAutomatic: "Automatic",
  highlight: "Highlight color",
  highlightNone: "No highlight",
  alignLeft: "Align left",
  alignCenter: "Center",
  alignRight: "Align right",
  justify: "Justify",
  lineSpacing: "Line spacing",
  spacingSingle: "Single",
  spacingDouble: "Double",
  bulletList: "Bulleted list",
  numberedList: "Numbered list",
  taskList: "Checklist",
  indent: "Increase indent",
  outdent: "Decrease indent",
  link: "Link",
  image: "Image",
  table: "Table",
  insertTable: "Insert table",
  addRowAbove: "Insert row above",
  addRowBelow: "Insert row below",
  deleteRow: "Delete row",
  addColumnLeft: "Insert column left",
  addColumnRight: "Insert column right",
  deleteColumn: "Delete column",
  mergeCells: "Merge cells",
  splitCell: "Split cell",
  headerRow: "Header row",
  deleteTable: "Delete table",
  horizontalRule: "Horizontal line",
  pageBreak: "Page break",
  find: "Find",
  replace: "Replace",
  findPlaceholder: "Find in document",
  replacePlaceholder: "Replace with",
  replaceAll: "Replace all",
  matchCase: "Match case",
  previousMatch: "Previous match",
  nextMatch: "Next match",
  showReplace: "Toggle replace",
  closeFind: "Close",
  matches: "{index} of {count}",
  noMatches: "No results",
  print: "Print",
  exportPdf: "Export PDF",
  pageSize: "Page size",
  pageSizeA4: "A4 (210 × 297 mm)",
  pageSizeLetter: "US Letter (8.5 × 11 in)",
  margins: "Margins",
  marginsNormal: "Normal",
  marginsNarrow: "Narrow",
  marginsModerate: "Moderate",
  marginsWide: "Wide",
  pageColor: "Page color",
  pageLight: "Light page",
  pageDark: "Dark page",
  ruler: "Ruler",
  leftMargin: "Left margin",
  rightMargin: "Right margin",
  leftIndent: "Left indent",
  firstLineIndent: "First-line indent",
  pageOf: "Page {page} of {pages}",
  words: "{count} words",
  characters: "{count} characters",
  zoom: "Zoom",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fitWidth: "Fit width",
  pageNumber: "Page {page} of {pages}",
  linkTitle: "Link",
  linkDescription: "Link the selected text to a web address.",
  linkUrl: "Address",
  linkApply: "Apply",
  linkRemove: "Remove link",
  cancel: "Cancel",
  imageTitle: "Insert image",
  imageDescription: "Insert an image from a web address or your computer.",
  imageUrl: "Image address",
  imageAlt: "Alternative text",
  imageInsert: "Insert",
  imageUpload: "Upload from computer",
  uploading: "Uploading…",
  uploadFailed: "The upload failed. Try again.",
}

/** A named colour of the colour menus. */
export interface DocumentColor {
  label: string
  value: string
}

/** Default text colours (Word's standard row plus greys). */
export const DOCUMENT_TEXT_COLORS: DocumentColor[] = [
  { label: "Black", value: "#000000" },
  { label: "Dark gray", value: "#434343" },
  { label: "Gray", value: "#999999" },
  { label: "Dark red", value: "#c00000" },
  { label: "Red", value: "#ff0000" },
  { label: "Orange", value: "#e69138" },
  { label: "Gold", value: "#bf9000" },
  { label: "Green", value: "#38761d" },
  { label: "Teal", value: "#0b7285" },
  { label: "Blue", value: "#1155cc" },
  { label: "Dark blue", value: "#073763" },
  { label: "Purple", value: "#674ea7" },
]

/** Default highlight colours. */
export const DOCUMENT_HIGHLIGHT_COLORS: DocumentColor[] = [
  { label: "Yellow", value: "#fff59d" },
  { label: "Bright green", value: "#b9f6ca" },
  { label: "Turquoise", value: "#a7ffeb" },
  { label: "Pink", value: "#f8bbd0" },
  { label: "Blue", value: "#bbdefb" },
  { label: "Red", value: "#ffcdd2" },
  { label: "Orange", value: "#ffe0b2" },
  { label: "Violet", value: "#e1bee7" },
  { label: "Gray", value: "#e0e0e0" },
]

/** A font of the font menu: the name and the CSS `font-family` stack. */
export interface DocumentFont {
  label: string
  value: string
}

/** Default fonts; the stacks fall back to metric-compatible system fonts. */
export const DOCUMENT_FONTS: DocumentFont[] = [
  { label: "Arial", value: "Arial, Helvetica, sans-serif" },
  { label: "Calibri", value: "Calibri, Carlito, 'Segoe UI', sans-serif" },
  { label: "Georgia", value: "Georgia, 'Times New Roman', serif" },
  { label: "Garamond", value: "Garamond, 'EB Garamond', Georgia, serif" },
  { label: "Helvetica", value: "Helvetica, Arial, sans-serif" },
  { label: "Times New Roman", value: "'Times New Roman', Times, serif" },
  { label: "Verdana", value: "Verdana, Geneva, sans-serif" },
  { label: "Courier New", value: "'Courier New', Courier, monospace" },
  { label: "System UI", value: "ui-sans-serif, system-ui, sans-serif" },
]

const MARGIN_PRESETS: Record<
  "normal" | "narrow" | "moderate" | "wide",
  DocumentMargins
> = {
  normal: { top: 72, right: 72, bottom: 72, left: 72 },
  narrow: { top: 36, right: 36, bottom: 36, left: 36 },
  moderate: { top: 72, right: 54, bottom: 72, left: 54 },
  wide: { top: 72, right: 144, bottom: 72, left: 144 },
}

const STYLE_SIZES: Record<string, number> = {
  title: 26,
  h1: 20,
  h2: 16,
  h3: 13,
}

/** Content of the editor: Tiptap JSON or an HTML string. */
export type DocumentContent = JSONContent | string

/** The page a header or footer is rendered for. */
export interface DocumentPageInfo {
  page: number
  pages: number
}

/** A header or footer: content, a function of the page, or `false` for none. */
export type DocumentPageSlot =
  React.ReactNode | ((page: DocumentPageInfo) => React.ReactNode) | false

/** What {@link DocumentEditorProps.onExportPdf} receives. */
export interface DocumentExport {
  json: JSONContent
  html: string
  pageSize: DocumentPageSize
  margins: DocumentMargins
  pages: number
}

/** Props of {@link DocumentEditor}. */
export interface DocumentEditorProps {
  /** Controlled content (Tiptap JSON or HTML). */
  value?: DocumentContent
  /** Initial content when uncontrolled. */
  defaultValue?: DocumentContent
  /** Called on every change with the JSON and the HTML of the document. */
  onChange?: (json: JSONContent, html: string) => void
  readOnly?: boolean
  placeholder?: string
  /** Uploads a picked, pasted or dropped image and resolves to its URL. */
  onUploadImage?: (file: File) => Promise<string>
  /** Adds an "Export PDF" button; the editor does no server work. */
  onExportPdf?: (document: DocumentExport) => void
  pageSize?: DocumentPageSize
  defaultPageSize?: DocumentPageSize
  onPageSizeChange?: (size: DocumentPageSize) => void
  /** Margins in points (72 pt = 1 in). */
  margins?: DocumentMargins
  defaultMargins?: Partial<DocumentMargins>
  onMarginsChange?: (margins: DocumentMargins) => void
  /** `dark` renders a dark sheet; printing always uses white paper. */
  pageTheme?: "light" | "dark"
  defaultPageTheme?: "light" | "dark"
  onPageThemeChange?: (theme: "light" | "dark") => void
  /** Initial zoom in percent (50–200) or `fit` for the width of the desk. */
  defaultZoom?: number | "fit"
  /** CSS `font-family` of Normal text. */
  fontFamily?: string
  /** Size of Normal text in points. */
  fontSize?: number
  /** Header of every page. */
  header?: DocumentPageSlot
  /** Footer of every page; defaults to "Page n of m". */
  footer?: DocumentPageSlot
  /** Show the ribbon (default: unless read-only). */
  toolbar?: boolean
  /** Show the ruler initially (default: unless read-only). */
  defaultRuler?: boolean
  statusBar?: boolean
  fonts?: DocumentFont[]
  textColors?: DocumentColor[]
  highlightColors?: DocumentColor[]
  labels?: Partial<DocumentEditorLabels>
  className?: string
}

function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? "")
  )
}

function useControllable<T>(
  value: T | undefined,
  initial: T,
  onChange?: (value: T) => void
) {
  const [inner, setInner] = React.useState(initial)
  const set = (next: T) => {
    setInner(next)
    onChange?.(next)
  }
  return [value ?? inner, set] as const
}

const subscribeNever = () => () => {}

function useIsMac() {
  return React.useSyncExternalStore(
    subscribeNever,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => true
  )
}

const emitted = new WeakMap<Editor, unknown>()
const applied = new WeakMap<Editor, unknown>()
const layouts = new WeakMap<Editor, string>()
const editables = new WeakMap<Editor, boolean>()

const focusOnMount = (el: HTMLInputElement | null) => {
  el?.focus()
  el?.select()
}

const DESK_PAD = 24

/**
 * A Word-like document editor on Tiptap: white sheets (A4 or US Letter) on a grey desk with real
 * margins, page breaks, headers and footers; content flows from sheet to sheet (blocks, list
 * items, table rows and paragraph lines move to the next page, with widow/orphan control). A
 * ribbon with styles, fonts, formatting, colours, alignment, spacing, lists, links, images,
 * tables, page breaks and find & replace; a ruler with margin and indent handles; a status bar
 * with page, word and character counts and zoom. `window.print()` prints the sheets as shown.
 */
export function DocumentEditor({
  value,
  defaultValue,
  onChange,
  readOnly = false,
  placeholder,
  onUploadImage,
  onExportPdf,
  pageSize: pageSizeProp,
  defaultPageSize = "a4",
  onPageSizeChange,
  margins: marginsProp,
  defaultMargins,
  onMarginsChange,
  pageTheme: pageThemeProp,
  defaultPageTheme = "light",
  onPageThemeChange,
  defaultZoom = 100,
  fontFamily = DOCUMENT_FONTS[0].value,
  fontSize = 11,
  header,
  footer,
  toolbar = !readOnly,
  defaultRuler = !readOnly,
  statusBar = true,
  fonts = DOCUMENT_FONTS,
  textColors = DOCUMENT_TEXT_COLORS,
  highlightColors = DOCUMENT_HIGHLIGHT_COLORS,
  labels: custom,
  className,
}: DocumentEditorProps) {
  const labels = { ...DOCUMENT_EDITOR_LABELS, ...custom }
  const mac = useIsMac()
  const [pageSize, setPageSize] = useControllable(
    pageSizeProp,
    defaultPageSize,
    onPageSizeChange
  )
  const [margins, setMargins] = useControllable<DocumentMargins>(
    marginsProp,
    { ...DEFAULT_MARGINS, ...defaultMargins },
    onMarginsChange
  )
  const [pageTheme, setPageTheme] = useControllable(
    pageThemeProp,
    defaultPageTheme,
    onPageThemeChange
  )
  const [zoom, setZoom] = React.useState<number | "fit">(defaultZoom)
  const [deskWidth, setDeskWidth] = React.useState<number>()
  const [pages, setPages] = React.useState(1)
  const [ruler, setRuler] = React.useState(defaultRuler)
  const [findMode, setFindMode] = React.useState<"find" | "replace" | null>(
    null
  )
  const [dialog, setDialog] = React.useState<"link" | "image" | null>(null)

  const initial = value ?? defaultValue ?? ""
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    editable: !readOnly,
    content: initial,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
        },
      }),
      TextStyleKit.configure({ lineHeight: false }),
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
        alignments: ["left", "center", "right", "justify"],
      }),
      Subscript,
      Superscript,
      TaskList,
      TaskItem.configure({ nested: true }),
      TableKit.configure({ table: { resizable: false } }),
      Image.configure({ allowBase64: true }),
      Placeholder.configure({
        placeholder: placeholder ?? labels.placeholder,
      }),
      CharacterCount,
      BlockFormat,
      PageBreak.configure({ label: labels.pageBreak }),
      FindReplace,
      Pagination,
    ],
    editorProps: {
      attributes: {
        "aria-label": labels.document,
        "aria-multiline": "true",
        role: "textbox",
      },
      handlePaste: (view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []).filter((f) =>
          f.type.startsWith("image/")
        )
        if (!files.length || !onUploadImage) return false
        for (const file of files) {
          void onUploadImage(file).then((src) => {
            const node = view.state.schema.nodes.image.create({ src })
            view.dispatch(view.state.tr.replaceSelectionWith(node))
          })
        }
        return true
      },
      handleDrop: (view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []).filter((f) =>
          f.type.startsWith("image/")
        )
        if (!files.length || !onUploadImage) return false
        const at = view.posAtCoords({
          left: event.clientX,
          top: event.clientY,
        })?.pos
        for (const file of files) {
          void onUploadImage(file).then((src) => {
            const node = view.state.schema.nodes.image.create({ src })
            view.dispatch(
              view.state.tr.insert(
                Math.min(
                  at ?? view.state.selection.from,
                  view.state.doc.content.size
                ),
                node
              )
            )
          })
        }
        return true
      },
    },
    onCreate: ({ editor }) => {
      applied.set(editor, initial)
      schedulePagination(editor.view, setPages)
    },
    onUpdate: ({ editor }) => {
      schedulePagination(editor.view, setPages)
      if (!onChange) return
      const json = editor.getJSON()
      emitted.set(editor, json)
      onChange(json, editor.getHTML())
    },
  })

  // Controlled value and read-only: applied outside render, without effects.
  if (editor && value !== undefined && value !== emitted.get(editor)) {
    if (value !== applied.get(editor)) {
      applied.set(editor, value)
      const same =
        typeof value === "string"
          ? value === editor.getHTML()
          : JSON.stringify(value) === JSON.stringify(editor.getJSON())
      if (!same) {
        queueMicrotask(() => {
          editor.commands.setContent(value, { emitUpdate: false })
          schedulePagination(editor.view, setPages)
        })
      }
    }
  }
  if (editor && editables.get(editor) !== !readOnly) {
    editables.set(editor, !readOnly)
    if (editor.isEditable === readOnly) {
      queueMicrotask(() => editor.setEditable(!readOnly, false))
    }
  }

  const size = PAGE_SIZES[pageSize]
  const m = {
    top: margins.top * PX_PER_PT,
    right: margins.right * PX_PER_PT,
    bottom: margins.bottom * PX_PER_PT,
    left: margins.left * PX_PER_PT,
  }
  const contentWidth = size.width - m.left - m.right
  const contentHeight = size.height - m.top - m.bottom
  const stride = size.height + PAGE_GAP
  const stackHeight = pages * size.height + (pages - 1) * PAGE_GAP
  const fitScale = deskWidth
    ? Math.min(2, Math.max(0.5, (deskWidth - DESK_PAD * 2) / size.width))
    : 1
  const scale = zoom === "fit" ? fitScale : zoom / 100
  const percent = Math.round(scale * 100)

  // A new page geometry needs a new layout; the resize observer does not see height-only changes.
  const layoutKey = `${size.height}|${m.top}|${m.bottom}|${fontFamily}|${fontSize}`
  if (editor && layouts.get(editor) !== layoutKey) {
    const first = !layouts.has(editor)
    layouts.set(editor, layoutKey)
    if (!first) schedulePagination(editor.view, setPages)
  }

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      if (!e) return null
      const para = e.isActive("heading")
        ? e.getAttributes("heading")
        : e.getAttributes("paragraph")
      let caretY = 0
      try {
        const view = e.view
        const coords = view.coordsAtPos(e.state.selection.head)
        const rect = view.dom.getBoundingClientRect()
        const s = view.dom.offsetWidth ? rect.width / view.dom.offsetWidth : 1
        caretY = Math.round((coords.top - rect.top) / s)
      } catch {
        caretY = 0
      }
      const count = (
        e.storage as unknown as { characterCount: CharacterCountStorage }
      ).characterCount
      const style = e.isActive("heading", { level: 1 })
        ? "h1"
        : e.isActive("heading", { level: 2 })
          ? "h2"
          : e.isActive("heading", { level: 3 })
            ? "h3"
            : e.isActive("codeBlock")
              ? "code"
              : e.isActive("blockquote")
                ? "quote"
                : para.styleName === "title"
                  ? "title"
                  : "normal"
      return {
        bold: e.isActive("bold"),
        italic: e.isActive("italic"),
        underline: e.isActive("underline"),
        strike: e.isActive("strike"),
        subscript: e.isActive("subscript"),
        superscript: e.isActive("superscript"),
        style,
        fontFamily: (e.getAttributes("textStyle").fontFamily as string) ?? "",
        fontSize: currentFontSize(e) ?? null,
        color: (e.getAttributes("textStyle").color as string) ?? "",
        highlight: (e.getAttributes("highlight").color as string) ?? "",
        align:
          (["center", "right", "justify"] as const).find((a) =>
            e.isActive({ textAlign: a })
          ) ?? "left",
        lineHeight: (para.lineHeight as string | null) ?? null,
        indent: (para.indent as number) || 0,
        firstLine: (para.firstLineIndent as number) || 0,
        paragraph: e.isActive("paragraph") || e.isActive("heading"),
        bullet: e.isActive("bulletList"),
        ordered: e.isActive("orderedList"),
        task: e.isActive("taskList"),
        link: e.isActive("link"),
        href: (e.getAttributes("link").href as string) ?? "",
        table: e.isActive("table"),
        canUndo: e.can().undo(),
        canRedo: e.can().redo(),
        canMerge: e.can().mergeCells(),
        canSplit: e.can().splitCell(),
        words: count.words(),
        characters: count.characters(),
        caretY,
      }
    },
  })

  const page = state
    ? Math.min(
        pages,
        Math.max(1, Math.floor((state.caretY + m.top) / stride) + 1)
      )
    : 1

  const deskRef = React.useCallback((desk: HTMLDivElement | null) => {
    if (!desk) return
    const observer = new ResizeObserver(([entry]) =>
      setDeskWidth(entry.contentRect.width)
    )
    observer.observe(desk)
    return () => observer.disconnect()
  }, [])

  const flowRef = React.useCallback(
    (flow: HTMLDivElement | null) => {
      if (!flow || !editor) return
      const observer = new ResizeObserver(() => {
        if (!editor.isDestroyed && needsPagination(editor.view)) {
          schedulePagination(editor.view, setPages)
        }
      })
      observer.observe(flow)
      return () => observer.disconnect()
    },
    [editor]
  )

  const stackRef = React.useCallback((stack: HTMLDivElement | null) => {
    if (!stack) return
    return registerPrintStack(stack)
  }, [])

  const print = () => {
    const stack = editor?.view.dom.closest<HTMLElement>("[data-doc-stack]")
    if (stack) printStack(stack)
  }

  const openFind = (mode: "find" | "replace") => {
    setFindMode(mode)
    const input = document.querySelector<HTMLInputElement>(
      "[data-doc-find-input]"
    )
    input?.focus()
    input?.select()
  }

  const closeFind = () => {
    setFindMode(null)
    if (editor) {
      const find = getFind(editor.state)
      setFind(editor, "", find?.caseSensitive ?? false)
      editor.commands.focus()
    }
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const mod = mac ? event.metaKey : event.ctrlKey
    if (!mod || event.altKey) return
    const key = event.key.toLowerCase()
    if (key === "f" && !event.shiftKey) {
      event.preventDefault()
      openFind("find")
    } else if (key === "h" && !readOnly) {
      event.preventDefault()
      openFind("replace")
    } else if (key === "k" && !readOnly && !event.shiftKey) {
      event.preventDefault()
      setDialog("link")
    } else if (key === "p" && !event.shiftKey) {
      event.preventDefault()
      print()
    }
  }

  const onStackMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!editor || readOnly) return
    const target = event.target as HTMLElement
    if (target.closest(".ProseMirror")) return
    const rect = editor.view.dom.getBoundingClientRect()
    const hit = editor.view.posAtCoords({
      left: Math.min(Math.max(event.clientX, rect.left + 2), rect.right - 2),
      top: Math.min(Math.max(event.clientY, rect.top + 1), rect.bottom - 1),
    })
    event.preventDefault()
    if (hit) editor.chain().focus().setTextSelection(hit.pos).run()
    else editor.commands.focus("end")
  }

  const sc = (keys: string) =>
    mac
      ? keys
          .replace(/Mod\+/g, "⌘")
          .replace(/Shift\+/g, "⇧")
          .replace(/Alt\+/g, "⌥")
      : keys.replace(/Mod\+/g, "Ctrl+")
  const aria = (keys: string) =>
    keys.replace(/Mod\+/g, mac ? "Meta+" : "Control+")

  const groups: RibbonGroup[] = []
  if (editor && state) {
    const chain = () => editor.chain().focus()
    const button = (
      id: string,
      label: string,
      icon: React.ReactNode,
      run: () => void,
      extra: { keys?: string; pressed?: boolean; disabled?: boolean } = {}
    ): RibbonAction => ({
      kind: "button",
      id,
      label,
      icon,
      run,
      pressed: extra.pressed,
      disabled: extra.disabled,
      shortcut: extra.keys ? sc(extra.keys) : undefined,
      keys: extra.keys ? aria(extra.keys) : undefined,
    })
    const setStyle = (style: string) => {
      const c = chain()
      if (style === "quote") {
        if (!editor.isActive("blockquote")) c.setParagraph().setBlockquote()
      } else {
        if (editor.isActive("blockquote")) c.unsetBlockquote()
        if (style === "h1" || style === "h2" || style === "h3") {
          c.setHeading({ level: Number(style[1]) as 1 | 2 | 3 })
        } else if (style === "code") {
          c.setCodeBlock()
        } else {
          c.setParagraph().updateAttributes("paragraph", {
            styleName: style === "title" ? "title" : null,
          })
        }
      }
      c.run()
    }
    const styles = [
      { id: "normal", label: labels.styleNormal, keys: "Mod+Alt+0", cls: "" },
      { id: "title", label: labels.styleTitle, cls: "text-lg" },
      {
        id: "h1",
        label: labels.styleHeading1,
        keys: "Mod+Alt+1",
        cls: "text-base font-semibold",
      },
      {
        id: "h2",
        label: labels.styleHeading2,
        keys: "Mod+Alt+2",
        cls: "font-semibold",
      },
      {
        id: "h3",
        label: labels.styleHeading3,
        keys: "Mod+Alt+3",
        cls: "font-semibold text-muted-foreground",
      },
      {
        id: "quote",
        label: labels.styleQuote,
        keys: "Mod+Shift+B",
        cls: "italic",
      },
      {
        id: "code",
        label: labels.styleCode,
        keys: "Mod+Alt+C",
        cls: "font-mono text-xs",
      },
    ]
    const fontLabel =
      fonts.find((f) => f.value === state.fontFamily)?.label ??
      (state.fontFamily
        ? state.fontFamily.split(",")[0].replace(/['"]/g, "")
        : (fonts.find((f) => f.value === fontFamily)?.label ??
          labels.fontDefault))
    const shownSize = state.fontSize ?? STYLE_SIZES[state.style] ?? fontSize
    const swatch = (color: string, none?: boolean) => (
      <span
        aria-hidden
        className={cn(
          "inline-block size-4 rounded-sm ring-1 ring-foreground/15",
          none &&
            "bg-[linear-gradient(135deg,transparent_45%,var(--color-destructive)_45%,var(--color-destructive)_55%,transparent_55%)]"
        )}
        style={none ? undefined : { background: color }}
      />
    )
    const colorIcon = (Icon: typeof BaselineIcon, color: string) => (
      <span className="relative flex flex-col items-center">
        <Icon aria-hidden className="size-4" />
        <span
          aria-hidden
          className="mt-px h-[3px] w-4 rounded-full"
          style={{ background: color || "currentColor" }}
        />
      </span>
    )

    groups.push({
      id: "history",
      label: labels.groupHistory,
      actions: [
        button("undo", labels.undo, <Undo2Icon />, () => chain().undo().run(), {
          keys: "Mod+Z",
          disabled: !state.canUndo,
        }),
        button("redo", labels.redo, <Redo2Icon />, () => chain().redo().run(), {
          keys: "Mod+Shift+Z",
          disabled: !state.canRedo,
        }),
      ],
    })
    groups.push({
      id: "font",
      label: labels.groupFont,
      actions: [
        {
          kind: "menu",
          id: "style",
          label: labels.style,
          text: styles.find((s) => s.id === state.style)?.label,
          width: 76,
          options: styles.map((s) => ({
            id: s.id,
            label: s.label,
            className: s.cls,
            active: state.style === s.id,
            shortcut: s.keys ? sc(s.keys) : undefined,
            run: () => setStyle(s.id),
          })),
        },
        {
          kind: "menu",
          id: "font-family",
          label: labels.font,
          text: fontLabel,
          width: 84,
          options: [
            {
              id: "default",
              label: labels.fontDefault,
              active: !state.fontFamily,
              run: () => chain().unsetFontFamily().run(),
            },
            ...fonts.map((f) => ({
              id: f.label,
              label: f.label,
              style: { fontFamily: f.value },
              active: state.fontFamily === f.value,
              run: () => chain().setFontFamily(f.value).run(),
            })),
          ],
        },
        {
          kind: "menu",
          id: "font-size",
          label: labels.fontSize,
          text: String(shownSize),
          width: 22,
          options: FONT_SIZES.map((s) => ({
            id: String(s),
            label: String(s),
            active: shownSize === s,
            run: () => chain().setFontSize(`${s}pt`).run(),
          })),
        },
      ],
    })
    groups.push({
      id: "format",
      label: labels.groupFormat,
      actions: [
        button(
          "bold",
          labels.bold,
          <BoldIcon />,
          () => chain().toggleBold().run(),
          {
            keys: "Mod+B",
            pressed: state.bold,
          }
        ),
        button(
          "italic",
          labels.italic,
          <ItalicIcon />,
          () => chain().toggleItalic().run(),
          {
            keys: "Mod+I",
            pressed: state.italic,
          }
        ),
        button(
          "underline",
          labels.underline,
          <UnderlineIcon />,
          () => chain().toggleUnderline().run(),
          { keys: "Mod+U", pressed: state.underline }
        ),
        button(
          "strike",
          labels.strike,
          <StrikethroughIcon />,
          () => chain().toggleStrike().run(),
          { keys: "Mod+Shift+S", pressed: state.strike }
        ),
        button(
          "subscript",
          labels.subscript,
          <SubscriptIcon />,
          () => chain().toggleSubscript().run(),
          { keys: "Mod+,", pressed: state.subscript }
        ),
        button(
          "superscript",
          labels.superscript,
          <SuperscriptIcon />,
          () => chain().toggleSuperscript().run(),
          { keys: "Mod+.", pressed: state.superscript }
        ),
        {
          kind: "menu",
          id: "color",
          label: labels.textColor,
          icon: colorIcon(BaselineIcon, state.color),
          layout: "grid",
          options: [
            {
              id: "auto",
              label: labels.colorAutomatic,
              preview: swatch("var(--doc-ink, currentColor)", true),
              active: !state.color,
              run: () => chain().unsetColor().run(),
            },
            ...textColors.map((c) => ({
              id: c.value,
              label: c.label,
              preview: swatch(c.value),
              active: state.color === c.value,
              run: () => chain().setColor(c.value).run(),
            })),
          ],
        },
        {
          kind: "menu",
          id: "highlight",
          label: labels.highlight,
          icon: colorIcon(HighlighterIcon, state.highlight),
          layout: "grid",
          options: [
            {
              id: "none",
              label: labels.highlightNone,
              preview: swatch("transparent", true),
              active: !state.highlight,
              run: () => chain().unsetHighlight().run(),
            },
            ...highlightColors.map((c) => ({
              id: c.value,
              label: c.label,
              preview: swatch(c.value),
              active: state.highlight === c.value,
              run: () => chain().setHighlight({ color: c.value }).run(),
            })),
          ],
        },
        button(
          "clear",
          labels.clearFormatting,
          <RemoveFormattingIcon />,
          () => clearFormatting(editor),
          { keys: "Mod+\\" }
        ),
      ],
    })
    const spacing = [
      { id: "1", label: labels.spacingSingle, keys: "Mod+1" },
      { id: "1.15", label: "1.15" },
      { id: "1.5", label: "1.5", keys: "Mod+5" },
      { id: "2", label: labels.spacingDouble, keys: "Mod+2" },
    ]
    groups.push({
      id: "paragraph",
      label: labels.groupParagraph,
      actions: [
        button(
          "left",
          labels.alignLeft,
          <TextAlignStartIcon />,
          () => chain().setTextAlign("left").run(),
          { keys: "Mod+Shift+L", pressed: state.align === "left" }
        ),
        button(
          "center",
          labels.alignCenter,
          <TextAlignCenterIcon />,
          () => chain().setTextAlign("center").run(),
          { keys: "Mod+Shift+E", pressed: state.align === "center" }
        ),
        button(
          "right",
          labels.alignRight,
          <TextAlignEndIcon />,
          () => chain().setTextAlign("right").run(),
          { keys: "Mod+Shift+R", pressed: state.align === "right" }
        ),
        button(
          "justify",
          labels.justify,
          <TextAlignJustifyIcon />,
          () => chain().setTextAlign("justify").run(),
          { keys: "Mod+Shift+J", pressed: state.align === "justify" }
        ),
        {
          kind: "menu",
          id: "spacing",
          label: labels.lineSpacing,
          icon: <WrapTextIcon aria-hidden />,
          options: spacing.map((s) => ({
            id: s.id,
            label: s.label,
            shortcut: s.keys ? sc(s.keys) : undefined,
            active: (state.lineHeight ?? "1.15") === s.id,
            run: () => setLineHeight(editor, s.id === "1.15" ? null : s.id),
          })),
        },
      ],
    })
    groups.push({
      id: "lists",
      label: labels.groupLists,
      actions: [
        button(
          "bullet",
          labels.bulletList,
          <ListIcon />,
          () => chain().toggleBulletList().run(),
          { keys: "Mod+Shift+8", pressed: state.bullet }
        ),
        button(
          "ordered",
          labels.numberedList,
          <ListOrderedIcon />,
          () => chain().toggleOrderedList().run(),
          { keys: "Mod+Shift+7", pressed: state.ordered }
        ),
        button(
          "task",
          labels.taskList,
          <ListTodoIcon />,
          () => chain().toggleTaskList().run(),
          { keys: "Mod+Shift+9", pressed: state.task }
        ),
        button(
          "outdent",
          labels.outdent,
          <ListIndentDecreaseIcon />,
          () => changeIndent(editor, -1),
          { keys: "Shift+Tab" }
        ),
        button(
          "indent",
          labels.indent,
          <ListIndentIncreaseIcon />,
          () => changeIndent(editor, 1),
          { keys: "Tab" }
        ),
      ],
    })
    groups.push({
      id: "insert",
      label: labels.groupInsert,
      actions: [
        button("link", labels.link, <LinkIcon />, () => setDialog("link"), {
          keys: "Mod+K",
          pressed: state.link,
        }),
        button("image", labels.image, <ImageIcon />, () => setDialog("image")),
        {
          kind: "menu",
          id: "table",
          label: labels.table,
          icon: <TableIcon aria-hidden />,
          options: [
            {
              id: "insert",
              label: labels.insertTable,
              preview: <TableIcon aria-hidden />,
              run: () =>
                chain()
                  .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                  .run(),
            },
            {
              id: "row-above",
              label: labels.addRowAbove,
              preview: <BetweenHorizontalStartIcon aria-hidden />,
              disabled: !state.table,
              run: () => chain().addRowBefore().run(),
            },
            {
              id: "row-below",
              label: labels.addRowBelow,
              preview: <BetweenHorizontalEndIcon aria-hidden />,
              disabled: !state.table,
              run: () => chain().addRowAfter().run(),
            },
            {
              id: "row-delete",
              label: labels.deleteRow,
              preview: <Trash2Icon aria-hidden />,
              disabled: !state.table,
              run: () => chain().deleteRow().run(),
            },
            {
              id: "col-left",
              label: labels.addColumnLeft,
              preview: <BetweenVerticalStartIcon aria-hidden />,
              disabled: !state.table,
              run: () => chain().addColumnBefore().run(),
            },
            {
              id: "col-right",
              label: labels.addColumnRight,
              preview: <BetweenVerticalEndIcon aria-hidden />,
              disabled: !state.table,
              run: () => chain().addColumnAfter().run(),
            },
            {
              id: "col-delete",
              label: labels.deleteColumn,
              preview: <Trash2Icon aria-hidden />,
              disabled: !state.table,
              run: () => chain().deleteColumn().run(),
            },
            {
              id: "merge",
              label: labels.mergeCells,
              preview: <TableCellsMergeIcon aria-hidden />,
              disabled: !state.canMerge,
              run: () => chain().mergeCells().run(),
            },
            {
              id: "split",
              label: labels.splitCell,
              preview: <TableCellsSplitIcon aria-hidden />,
              disabled: !state.canSplit,
              run: () => chain().splitCell().run(),
            },
            {
              id: "header",
              label: labels.headerRow,
              preview: <TableIcon aria-hidden />,
              disabled: !state.table,
              run: () => chain().toggleHeaderRow().run(),
            },
            {
              id: "delete",
              label: labels.deleteTable,
              preview: <Trash2Icon aria-hidden />,
              disabled: !state.table,
              run: () => chain().deleteTable().run(),
            },
          ],
        },
        button("hr", labels.horizontalRule, <MinusIcon />, () =>
          chain().setHorizontalRule().run()
        ),
        button(
          "page-break",
          labels.pageBreak,
          <SeparatorHorizontalIcon />,
          () => chain().setPageBreak().run(),
          { keys: "Mod+Enter" }
        ),
      ],
    })
    const tools: RibbonAction[] = [
      button("find", labels.find, <SearchIcon />, () => openFind("find"), {
        keys: "Mod+F",
        pressed: findMode !== null,
      }),
      button(
        "replace",
        labels.replace,
        <ReplaceIcon />,
        () => openFind("replace"),
        {
          keys: "Mod+H",
        }
      ),
      button("print", labels.print, <PrinterIcon />, print, { keys: "Mod+P" }),
    ]
    if (onExportPdf) {
      tools.push(
        button("pdf", labels.exportPdf, <FileDownIcon />, () =>
          onExportPdf({
            json: editor.getJSON(),
            html: editor.getHTML(),
            pageSize,
            margins,
            pages,
          })
        )
      )
    }
    groups.push({ id: "tools", label: labels.groupTools, actions: tools })
    groups.push({
      id: "layout",
      label: labels.groupLayout,
      actions: [
        {
          kind: "menu",
          id: "size",
          label: labels.pageSize,
          icon: <FileTextIcon aria-hidden />,
          options: (["a4", "letter"] as const).map((s) => ({
            id: s,
            label: s === "a4" ? labels.pageSizeA4 : labels.pageSizeLetter,
            active: pageSize === s,
            run: () => {
              setPageSize(s)
              editor.commands.focus()
            },
          })),
        },
        {
          kind: "menu",
          id: "margins",
          label: labels.margins,
          icon: <RulerIcon aria-hidden />,
          options: (
            Object.keys(MARGIN_PRESETS) as (keyof typeof MARGIN_PRESETS)[]
          ).map((preset) => {
            const v = MARGIN_PRESETS[preset]
            const name = {
              normal: labels.marginsNormal,
              narrow: labels.marginsNarrow,
              moderate: labels.marginsModerate,
              wide: labels.marginsWide,
            }[preset]
            return {
              id: preset,
              label: name,
              active:
                margins.top === v.top &&
                margins.left === v.left &&
                margins.right === v.right &&
                margins.bottom === v.bottom,
              run: () => {
                setMargins(v)
                editor.commands.focus()
              },
            }
          }),
        },
        button(
          "theme",
          pageTheme === "dark" ? labels.pageLight : labels.pageDark,
          pageTheme === "dark" ? <SunIcon /> : <MoonIcon />,
          () => setPageTheme(pageTheme === "dark" ? "light" : "dark"),
          { pressed: pageTheme === "dark" }
        ),
        button("ruler", labels.ruler, <RulerIcon />, () => setRuler(!ruler), {
          pressed: ruler,
        }),
      ],
    })
  }

  const slot = (value: DocumentPageSlot | undefined, info: DocumentPageInfo) =>
    value === false || value === undefined || value === null
      ? null
      : typeof value === "function"
        ? value(info)
        : value
  const hfDistance = Math.min(48, m.top * 0.45)
  const footerDistance = Math.min(48, m.bottom * 0.45)

  const sheets = Array.from({ length: pages }, (_, i) => (
    <div
      key={i}
      data-sheet={i}
      className="doc-paper absolute left-0 shadow-[0_1px_3px_rgba(0,0,0,.12),0_4px_14px_rgba(0,0,0,.08)] ring-1 ring-black/5"
      style={{ top: i * stride, width: size.width, height: size.height }}
    />
  ))
  // Headers and footers lie above the text flow, so nothing painted by the flow hides them.
  const overlays = Array.from({ length: pages }, (_, i) => {
    const info = { page: i + 1, pages }
    const head = slot(header, info)
    const foot =
      footer === undefined ? (
        <span className="mx-auto">{fill(labels.pageNumber, info)}</span>
      ) : (
        slot(footer, info)
      )
    if (head === null && foot === null) return null
    return (
      <div
        key={i}
        data-sheet-overlay={i}
        className="pointer-events-none absolute left-0"
        style={{ top: i * stride, width: size.width, height: size.height }}
      >
        {head !== null && (
          <div
            className="doc-sheet-header"
            style={{ top: hfDistance, left: m.left, right: m.right }}
          >
            {head}
          </div>
        )}
        {foot !== null && (
          <div
            className="doc-sheet-footer"
            style={{ bottom: footerDistance, left: m.left, right: m.right }}
          >
            {foot}
          </div>
        )}
      </div>
    )
  })

  const stackStyle = {
    width: size.width,
    height: stackHeight,
    transform: `scale(${scale})`,
    "--doc-gap": `${PAGE_GAP}px`,
    "--doc-font": fontFamily,
    "--doc-size": `${fontSize}pt`,
    "--doc-content-h": `${contentHeight}px`,
    "--doc-desk": "var(--muted)",
  } as React.CSSProperties

  return (
    <div
      data-slot="document-editor"
      onKeyDown={onKeyDown}
      className={cn(
        "flex h-[720px] min-h-0 flex-col overflow-hidden rounded-xl border bg-card text-card-foreground",
        className
      )}
    >
      <style href="opngw-document-editor" precedence="default">
        {DOCUMENT_EDITOR_CSS}
      </style>
      {toolbar && !readOnly && (
        <Ribbon
          groups={groups}
          label={labels.toolbar}
          moreLabel={labels.more}
        />
      )}
      <div className="relative min-h-0 flex-1">
        <div ref={deskRef} className="absolute inset-0 overflow-auto bg-muted">
          <div
            className="mx-auto flex flex-col items-center pb-10"
            style={{ width: size.width * scale + DESK_PAD * 2 }}
          >
            {ruler && !readOnly ? (
              <div className="sticky top-0 z-10 flex w-full justify-center bg-muted py-2">
                <DocumentRuler
                  pageWidth={size.width}
                  scale={scale}
                  unit={size.unit}
                  marginLeft={m.left}
                  marginRight={m.right}
                  indent={(state?.indent ?? 0) * PX_PER_PT}
                  firstLine={(state?.firstLine ?? 0) * PX_PER_PT}
                  indentDisabled={!state?.paragraph}
                  onMargins={(left, right) =>
                    setMargins({
                      ...margins,
                      left: Math.round((left / PX_PER_PT) * 10) / 10,
                      right: Math.round((right / PX_PER_PT) * 10) / 10,
                    })
                  }
                  onIndent={(indent, firstLine) => {
                    if (!editor) return
                    setBlockAttrs(editor, {
                      indent: Math.round((indent / PX_PER_PT) * 10) / 10,
                      firstLineIndent:
                        Math.round((firstLine / PX_PER_PT) * 10) / 10,
                    })
                  }}
                  labels={{
                    ruler: labels.ruler,
                    leftMargin: labels.leftMargin,
                    rightMargin: labels.rightMargin,
                    leftIndent: labels.leftIndent,
                    firstLineIndent: labels.firstLineIndent,
                  }}
                />
              </div>
            ) : (
              <div aria-hidden className="h-6" />
            )}
            <div
              style={{
                width: size.width * scale,
                height: stackHeight * scale,
              }}
            >
              <div
                ref={stackRef}
                data-doc-stack=""
                data-page-theme={pageTheme}
                data-page-width={size.width}
                data-page-height={size.height}
                data-page-css={size.css}
                data-margin-top={m.top}
                data-margin-bottom={m.bottom}
                data-margin-left={m.left}
                data-content-width={contentWidth}
                data-gap={PAGE_GAP}
                data-pages={pages}
                onMouseDown={onStackMouseDown}
                className="doc-stack relative origin-top-left"
                style={stackStyle}
              >
                {sheets}
                <div
                  ref={flowRef}
                  className="doc-flow absolute"
                  style={{ top: m.top, left: m.left, width: contentWidth }}
                >
                  {editor ? (
                    <EditorContent editor={editor} />
                  ) : (
                    <div
                      aria-hidden
                      className="h-4 w-2/3 animate-pulse rounded bg-black/5"
                    />
                  )}
                </div>
                {overlays}
              </div>
            </div>
          </div>
        </div>
        {findMode && editor && (
          <FindPanel
            editor={editor}
            replace={findMode === "replace" && !readOnly}
            onToggleReplace={() =>
              setFindMode(findMode === "replace" ? "find" : "replace")
            }
            onClose={closeFind}
            labels={labels}
          />
        )}
      </div>
      {statusBar && (
        <div className="flex min-h-9 flex-wrap items-center gap-x-4 gap-y-1 border-t bg-card px-3 py-1 text-xs text-muted-foreground">
          <span aria-live="polite" className="tabular-nums">
            {fill(labels.pageOf, { page, pages })}
          </span>
          <span className="tabular-nums">
            {fill(labels.words, {
              count: (state?.words ?? 0).toLocaleString("en-US"),
            })}
          </span>
          <span className="hidden tabular-nums sm:inline">
            {fill(labels.characters, {
              count: (state?.characters ?? 0).toLocaleString("en-US"),
            })}
          </span>
          <div className="ml-auto flex items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={labels.zoomOut}
              title={labels.zoomOut}
              disabled={percent <= 50}
              onClick={() =>
                setZoom(Math.max(50, Math.ceil(percent / 10) * 10 - 10))
              }
            >
              <MinusIcon aria-hidden />
            </Button>
            <Slider
              locale="en-US"
              aria-label={labels.zoom}
              className="w-24 sm:w-32"
              min={50}
              max={200}
              step={5}
              value={[percent]}
              onValueChange={(v) =>
                setZoom(Array.isArray(v) ? (v[0] ?? 100) : (v as number))
              }
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={labels.zoomIn}
              title={labels.zoomIn}
              disabled={percent >= 200}
              onClick={() =>
                setZoom(Math.min(200, Math.floor(percent / 10) * 10 + 10))
              }
            >
              <PlusIcon aria-hidden />
            </Button>
            <span className="w-12 text-right whitespace-nowrap tabular-nums">
              {percent} %
            </span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              aria-pressed={zoom === "fit"}
              onClick={() => setZoom(zoom === "fit" ? 100 : "fit")}
              className="aria-pressed:bg-accent aria-pressed:text-accent-foreground"
            >
              {labels.fitWidth}
            </Button>
          </div>
        </div>
      )}
      {editor && (
        <Dialog
          open={dialog === "link"}
          onOpenChange={(open) => !open && setDialog(null)}
        >
          <DialogContent>
            <LinkForm
              editor={editor}
              href={state?.href ?? ""}
              active={state?.link ?? false}
              labels={labels}
              onDone={() => setDialog(null)}
            />
          </DialogContent>
        </Dialog>
      )}
      {editor && (
        <Dialog
          open={dialog === "image"}
          onOpenChange={(open) => !open && setDialog(null)}
        >
          <DialogContent>
            <ImageForm
              editor={editor}
              onUploadImage={onUploadImage}
              labels={labels}
              onDone={() => setDialog(null)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

function FindPanel({
  editor,
  replace,
  onToggleReplace,
  onClose,
  labels,
}: {
  editor: Editor
  replace: boolean
  onToggleReplace: () => void
  onClose: () => void
  labels: DocumentEditorLabels
}) {
  const find = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const f = getFind(e.state)
      return {
        query: f?.query ?? "",
        caseSensitive: f?.caseSensitive ?? false,
        count: f?.matches.length ?? 0,
        index: f?.index ?? 0,
      }
    },
  })
  const [replacement, setReplacement] = React.useState("")

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault()
      onClose()
    }
  }

  return (
    <div
      role="search"
      aria-label={labels.find}
      onKeyDown={onKeyDown}
      className="absolute top-3 right-5 z-20 flex w-[min(22rem,calc(100%-2.5rem))] flex-col gap-1.5 rounded-lg border bg-popover p-1.5 text-popover-foreground shadow-lg"
    >
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={labels.showReplace}
          aria-expanded={replace}
          title={labels.showReplace}
          onClick={onToggleReplace}
        >
          <ChevronDownIcon
            aria-hidden
            className={cn("transition-transform", !replace && "-rotate-90")}
          />
        </Button>
        <div className="relative min-w-0 flex-1">
          <Input
            ref={focusOnMount}
            data-doc-find-input=""
            aria-label={labels.find}
            placeholder={labels.findPlaceholder}
            value={find.query}
            onChange={(event) =>
              setFind(editor, event.target.value, find.caseSensitive)
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                findStep(editor, event.shiftKey ? -1 : 1)
              }
            }}
            className="h-7 pr-16 text-xs"
          />
          <span
            aria-live="polite"
            className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[11px] text-muted-foreground tabular-nums"
          >
            {find.query
              ? find.count
                ? fill(labels.matches, {
                    index: find.index + 1,
                    count: find.count,
                  })
                : labels.noMatches
              : ""}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={labels.matchCase}
          title={labels.matchCase}
          aria-pressed={find.caseSensitive}
          onClick={() => setFind(editor, find.query, !find.caseSensitive)}
          className="aria-pressed:bg-accent aria-pressed:text-accent-foreground"
        >
          <CaseSensitiveIcon aria-hidden />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={labels.previousMatch}
          title={labels.previousMatch}
          disabled={!find.count}
          onClick={() => findStep(editor, -1)}
        >
          <ChevronUpIcon aria-hidden />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={labels.nextMatch}
          title={labels.nextMatch}
          disabled={!find.count}
          onClick={() => findStep(editor, 1)}
        >
          <ChevronDownIcon aria-hidden />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={labels.closeFind}
          title={labels.closeFind}
          onClick={onClose}
        >
          <XIcon aria-hidden />
        </Button>
      </div>
      {replace && (
        <div className="flex items-center gap-1 pl-7">
          <Input
            aria-label={labels.replace}
            placeholder={labels.replacePlaceholder}
            value={replacement}
            onChange={(event) => setReplacement(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                replaceCurrent(editor, replacement)
              }
            }}
            className="h-7 min-w-0 flex-1 text-xs"
          />
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={!find.count}
            onClick={() => replaceCurrent(editor, replacement)}
          >
            {labels.replace}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={!find.count}
            onClick={() => replaceAll(editor, replacement)}
          >
            {labels.replaceAll}
          </Button>
        </div>
      )}
    </div>
  )
}

function LinkForm({
  editor,
  href,
  active,
  labels,
  onDone,
}: {
  editor: Editor
  href: string
  active: boolean
  labels: DocumentEditorLabels
  onDone: () => void
}) {
  const [url, setUrl] = React.useState(href)
  const apply = (event: React.FormEvent) => {
    event.preventDefault()
    const target = url.trim()
    if (!target) return
    const chain = editor.chain().focus()
    if (editor.state.selection.empty && !active) {
      chain
        .insertContent({
          type: "text",
          text: target,
          marks: [{ type: "link", attrs: { href: target } }],
        })
        .run()
    } else {
      chain.extendMarkRange("link").setLink({ href: target }).run()
    }
    onDone()
  }
  return (
    <form onSubmit={apply} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>{labels.linkTitle}</DialogTitle>
        <DialogDescription>{labels.linkDescription}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-2">
        <Label htmlFor="doc-link-url">{labels.linkUrl}</Label>
        <Input
          id="doc-link-url"
          ref={focusOnMount}
          type="url"
          inputMode="url"
          placeholder="https://"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
      </div>
      <DialogFooter>
        {active && (
          <Button
            type="button"
            variant="outline"
            className="sm:mr-auto"
            onClick={() => {
              editor.chain().focus().extendMarkRange("link").unsetLink().run()
              onDone()
            }}
          >
            {labels.linkRemove}
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={onDone}>
          {labels.cancel}
        </Button>
        <Button type="submit" disabled={!url.trim()}>
          {labels.linkApply}
        </Button>
      </DialogFooter>
    </form>
  )
}

function ImageForm({
  editor,
  onUploadImage,
  labels,
  onDone,
}: {
  editor: Editor
  onUploadImage?: (file: File) => Promise<string>
  labels: DocumentEditorLabels
  onDone: () => void
}) {
  const [url, setUrl] = React.useState("")
  const [alt, setAlt] = React.useState("")
  const [status, setStatus] = React.useState<"idle" | "busy" | "failed">("idle")
  const insert = (src: string) => {
    editor
      .chain()
      .focus()
      .setImage({ src, alt: alt.trim() || undefined })
      .run()
    onDone()
  }
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (url.trim()) insert(url.trim())
      }}
      className="grid gap-4"
    >
      <DialogHeader>
        <DialogTitle>{labels.imageTitle}</DialogTitle>
        <DialogDescription>{labels.imageDescription}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-2">
        <Label htmlFor="doc-image-url">{labels.imageUrl}</Label>
        <Input
          id="doc-image-url"
          ref={focusOnMount}
          type="url"
          inputMode="url"
          placeholder="https://"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="doc-image-alt">{labels.imageAlt}</Label>
        <Input
          id="doc-image-alt"
          value={alt}
          onChange={(event) => setAlt(event.target.value)}
        />
      </div>
      {status === "failed" && (
        <p role="alert" className="text-sm text-destructive">
          {labels.uploadFailed}
        </p>
      )}
      <DialogFooter>
        {onUploadImage && (
          <Button
            type="button"
            variant="outline"
            className="relative sm:mr-auto"
            disabled={status === "busy"}
            render={<label />}
            nativeButton={false}
          >
            <UploadIcon data-icon="inline-start" />
            {status === "busy" ? labels.uploading : labels.imageUpload}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={async (event) => {
                const file = event.target.files?.[0]
                if (!file) return
                setStatus("busy")
                try {
                  insert(await onUploadImage(file))
                } catch {
                  setStatus("failed")
                }
              }}
            />
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={onDone}>
          {labels.cancel}
        </Button>
        <Button type="submit" disabled={!url.trim()}>
          {labels.imageInsert}
        </Button>
      </DialogFooter>
    </form>
  )
}
