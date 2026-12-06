"use client"

import { EditorContent, useEditor, useEditorState } from "@tiptap/react"
import { StarterKit } from "@tiptap/starter-kit"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  BoldIcon,
  BracesIcon,
  CodeIcon,
  Columns2Icon,
  Columns3Icon,
  CopyIcon,
  FootprintsIcon,
  GripVerticalIcon,
  HeadingIcon,
  ImageIcon,
  ItalicIcon,
  LayoutTemplateIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  type LucideIcon,
  MinusIcon,
  MonitorIcon,
  MoveVerticalIcon,
  PanelRightIcon,
  PlusIcon,
  RedoIcon,
  SaveIcon,
  Share2Icon,
  SmartphoneIcon,
  SquareIcon,
  Trash2Icon,
  TypeIcon,
  UndoIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  blockPadding,
  EMAIL_DEFAULT_PADDING,
  EMAIL_MERGE_TAGS,
  type EmailAlign,
  type EmailBlock,
  type EmailBlockType,
  type EmailColumnsBlock,
  type EmailDocument,
  type EmailLeafBlock,
  type EmailMergeTag,
  type EmailPadding,
  type EmailSectionBlock,
  type EmailSettings,
  emailSettings,
  renderEmailBlockHtml,
  renderEmailHtml,
  renderEmailText,
  sampleValues,
} from "@/components/opngw/email-render"
import type { EmailTemplate } from "@/components/opngw/email-templates"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The entries of the block palette (columns come with two or three columns). */
export type EmailPaletteKind =
  Exclude<EmailBlockType, "columns"> | "columns-2" | "columns-3"

/** The palette in its order. */
export const EMAIL_PALETTE: EmailPaletteKind[] = [
  "section",
  "columns-2",
  "columns-3",
  "heading",
  "text",
  "image",
  "button",
  "divider",
  "spacer",
  "social",
  "footer",
  "html",
]

/** The texts of the email builder. */
export interface EmailBuilderLabels {
  palette: string
  canvas: string
  properties: string
  document: string
  /** The palette entries' and blocks' names. */
  blockTypes: Record<EmailPaletteKind | "columns", string>
  /** A palette button's accessible name: `{type}`. */
  add: string
  addBlock: string
  edit: string
  preview: string
  plainText: string
  view: string
  desktop: string
  mobile: string
  device: string
  undo: string
  redo: string
  save: string
  templates: string
  noTemplates: string
  /** A block's drag handle: `{type}`. */
  move: string
  /** A block's edit button: `{type}`. */
  select: string
  moveUp: string
  moveDown: string
  duplicate: string
  remove: string
  close: string
  empty: string
  dropHere: string
  imagePlaceholder: string
  noSelection: string
  /** How keyboard dragging works (screen readers read it on the handles). */
  instructions: string
  /** `{type}`, `{position}`, `{count}`, `{container}`. */
  pickedUp: string
  moved: string
  dropped: string
  /** `{type}`, `{position}`, `{container}`. */
  cancelled: string
  /** A new block from the palette was not added: `{type}`. */
  cancelledNew: string
  /** `{type}`. */
  added: string
  removed: string
  duplicated: string
  undone: string
  redone: string
  /** `{name}`. */
  loaded: string
  saved: string
  root: string
  /** `{n}`. */
  column: string
  // Fields
  padding: string
  top: string
  right: string
  bottom: string
  left: string
  background: string
  none: string
  align: string
  center: string
  color: string
  textColor: string
  text: string
  level: string
  fontSize: string
  src: string
  alt: string
  altHint: string
  width: string
  link: string
  label: string
  radius: string
  fullWidth: string
  thickness: string
  widthPercent: string
  height: string
  links: string
  linkLabel: string
  linkUrl: string
  icon: string
  addLink: string
  removeLink: string
  footerText: string
  address: string
  unsubscribeLabel: string
  unsubscribeUrl: string
  preferencesLabel: string
  preferencesUrl: string
  html: string
  htmlHint: string
  columnCount: string
  columnWidths: string
  equal: string
  gap: string
  valign: string
  middle: string
  borderColor: string
  preheader: string
  preheaderHint: string
  contentWidth: string
  pageBackground: string
  contentBackground: string
  linkColor: string
  fontFamily: string
  mergeTags: string
  bold: string
  italic: string
  bulletList: string
  orderedList: string
  apply: string
  unlink: string
  /** Defaults of new blocks. */
  newHeading: string
  newText: string
  newButton: string
  newFooterText: string
  newFooterAddress: string
  newUnsubscribe: string
}

export const EMAIL_BUILDER_LABELS: EmailBuilderLabels = {
  palette: "Blocks",
  canvas: "Email content",
  properties: "Properties",
  document: "Email settings",
  blockTypes: {
    section: "Section",
    columns: "Columns",
    "columns-2": "2 columns",
    "columns-3": "3 columns",
    heading: "Heading",
    text: "Text",
    image: "Image",
    button: "Button",
    divider: "Divider",
    spacer: "Spacer",
    social: "Social links",
    footer: "Footer",
    html: "HTML",
  },
  add: "Add {type}",
  addBlock: "Add block",
  edit: "Edit",
  preview: "Preview",
  plainText: "Plain text",
  view: "View",
  desktop: "Desktop",
  mobile: "Mobile",
  device: "Preview width",
  undo: "Undo",
  redo: "Redo",
  save: "Save",
  templates: "Templates",
  noTemplates: "No templates",
  move: "Move {type}",
  select: "Edit {type}",
  moveUp: "Move up",
  moveDown: "Move down",
  duplicate: "Duplicate",
  remove: "Delete",
  close: "Close",
  empty: "Drag a block here, or pick one from the blocks.",
  dropHere: "Drop blocks here",
  imagePlaceholder: "Add an image URL in the properties",
  noSelection: "Select a block to edit it.",
  instructions:
    "To move a block with the keyboard, press Space or Enter on its handle, move it with the arrow keys, press Space or Enter to drop it, or Escape to cancel. In the blocks, Space or Enter picks up a new block the same way.",
  pickedUp:
    "Picked up {type}. Position {position} of {count} in {container}. Use the arrow keys to move, Space or Enter to drop, Escape to cancel.",
  moved: "{type}: position {position} of {count} in {container}.",
  dropped: "{type} dropped at position {position} of {count} in {container}.",
  cancelled:
    "Move cancelled. {type} is back at position {position} in {container}.",
  cancelledNew: "Cancelled. {type} was not added.",
  added: "{type} added.",
  removed: "{type} deleted.",
  duplicated: "{type} duplicated.",
  undone: "Undone.",
  redone: "Redone.",
  loaded: "Template {name} loaded.",
  saved: "Saved.",
  root: "the email",
  column: "column {n}",
  padding: "Padding",
  top: "Top",
  right: "Right",
  bottom: "Bottom",
  left: "Left",
  background: "Background",
  none: "None",
  align: "Alignment",
  center: "Center",
  color: "Colour",
  textColor: "Text colour",
  text: "Text",
  level: "Level",
  fontSize: "Font size",
  src: "Image URL",
  alt: "Alt text",
  altHint:
    "Describe the image for people who cannot see it; leave empty only for decorative images.",
  width: "Width (px)",
  link: "Link",
  label: "Label",
  radius: "Corner radius",
  fullWidth: "Full width",
  thickness: "Thickness",
  widthPercent: "Width (%)",
  height: "Height",
  links: "Links",
  linkLabel: "Name",
  linkUrl: "URL",
  icon: "Icon URL (PNG)",
  addLink: "Add link",
  removeLink: "Remove link",
  footerText: "Text",
  address: "Postal address",
  unsubscribeLabel: "Unsubscribe text",
  unsubscribeUrl: "Unsubscribe URL",
  preferencesLabel: "Preferences text",
  preferencesUrl: "Preferences URL",
  html: "HTML",
  htmlHint: "Inserted as is; scripts and event handlers are removed.",
  columnCount: "Columns",
  columnWidths: "Widths",
  equal: "Equal",
  gap: "Gap",
  valign: "Vertical alignment",
  middle: "Middle",
  borderColor: "Border",
  preheader: "Preheader",
  preheaderHint: "The preview text after the subject in the inbox.",
  contentWidth: "Content width",
  pageBackground: "Page background",
  contentBackground: "Content background",
  linkColor: "Link colour",
  fontFamily: "Font",
  mergeTags: "Insert merge tag",
  bold: "Bold",
  italic: "Italic",
  bulletList: "Bulleted list",
  orderedList: "Numbered list",
  apply: "Apply",
  unlink: "Remove link",
  newHeading: "A clear headline",
  newText: "<p>Write something worth reading.</p>",
  newButton: "Call to action",
  newFooterText:
    "You receive this email because you subscribed to our newsletter.",
  newFooterAddress: "Company name\nStreet 1\n12345 City, Country",
  newUnsubscribe: "Unsubscribe",
}

const ICONS: Record<EmailPaletteKind, LucideIcon> = {
  section: SquareIcon,
  "columns-2": Columns2Icon,
  "columns-3": Columns3Icon,
  heading: HeadingIcon,
  text: TypeIcon,
  image: ImageIcon,
  button: LinkIcon,
  divider: MinusIcon,
  spacer: MoveVerticalIcon,
  social: Share2Icon,
  footer: FootprintsIcon,
  html: CodeIcon,
}

const FONTS = [
  { value: "Helvetica, Arial, sans-serif", label: "Helvetica / Arial" },
  { value: "Georgia, 'Times New Roman', serif", label: "Georgia" },
  { value: "Verdana, Geneva, sans-serif", label: "Verdana" },
  { value: "'Trebuchet MS', Tahoma, sans-serif", label: "Trebuchet MS" },
  { value: "'Courier New', Courier, monospace", label: "Courier New" },
]

const DRAG_TYPE = "application/x-opngw-email-block"
const MOBILE_WIDTH = 375

function fmt(text: string, values: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (m, k: string) =>
    k in values ? String(values[k]) : m
  )
}

function newId(prefix = "b") {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

/** An empty email with the default settings. */
export function createEmailDocument(
  doc: Partial<EmailDocument> = {}
): EmailDocument {
  return { version: 1, settings: {}, blocks: [], ...doc }
}

// ─── Tree operations ────────────────────────────────────────────────────────────────────────

/** A list of blocks: the email (`parent: null`), a section, or one column of a columns block. */
interface Slot {
  parent: string | null
  column: number
}

/** A place in a list. */
interface Position {
  slot: Slot
  index: number
}

const ROOT: Slot = { parent: null, column: 0 }

function sameSlot(a: Slot, b: Slot) {
  return a.parent === b.parent && a.column === b.column
}

function findBlock(blocks: EmailBlock[], id: string): EmailBlock | undefined {
  for (const b of blocks) {
    if (b.id === id) return b
    if (b.type === "section") {
      const hit = findBlock(b.children, id)
      if (hit) return hit
    }
    if (b.type === "columns")
      for (const col of b.columns) {
        const hit = findBlock(col, id)
        if (hit) return hit
      }
  }
  return undefined
}

function listOf(doc: EmailDocument, slot: Slot): EmailBlock[] {
  if (slot.parent === null) return doc.blocks
  const b = findBlock(doc.blocks, slot.parent)
  if (b?.type === "section") return b.children
  if (b?.type === "columns") return b.columns[slot.column] ?? []
  return []
}

function mapBlocks(
  blocks: EmailBlock[],
  id: string,
  fn: (b: EmailBlock) => EmailBlock
): EmailBlock[] {
  return blocks.map((b) => {
    if (b.id === id) return fn(b)
    if (b.type === "section")
      return {
        ...b,
        children: mapBlocks(
          b.children,
          id,
          fn
        ) as EmailSectionBlock["children"],
      }
    if (b.type === "columns")
      return {
        ...b,
        columns: b.columns.map(
          (col) => mapBlocks(col, id, fn) as EmailLeafBlock[]
        ),
      }
    return b
  })
}

function setList(
  doc: EmailDocument,
  slot: Slot,
  list: EmailBlock[]
): EmailDocument {
  if (slot.parent === null) return { ...doc, blocks: list }
  return {
    ...doc,
    blocks: mapBlocks(doc.blocks, slot.parent, (b) =>
      b.type === "section"
        ? { ...b, children: list as EmailSectionBlock["children"] }
        : b.type === "columns"
          ? {
              ...b,
              columns: b.columns.map((c, i) =>
                i === slot.column ? (list as EmailLeafBlock[]) : c
              ),
            }
          : b
    ),
  }
}

function locate(doc: EmailDocument, id: string): Position | undefined {
  const walk = (list: EmailBlock[], slot: Slot): Position | undefined => {
    for (const [index, b] of list.entries()) {
      if (b.id === id) return { slot, index }
      if (b.type === "section") {
        const hit = walk(b.children, { parent: b.id, column: 0 })
        if (hit) return hit
      }
      if (b.type === "columns")
        for (const [c, col] of b.columns.entries()) {
          const hit = walk(col, { parent: b.id, column: c })
          if (hit) return hit
        }
    }
    return undefined
  }
  return walk(doc.blocks, ROOT)
}

function removeBlock(doc: EmailDocument, id: string): EmailDocument {
  const at = locate(doc, id)
  if (!at) return doc
  const list = listOf(doc, at.slot).slice()
  list.splice(at.index, 1)
  return setList(doc, at.slot, list)
}

function insertBlock(
  doc: EmailDocument,
  block: EmailBlock,
  at: Position
): EmailDocument {
  const list = listOf(doc, at.slot).slice()
  list.splice(Math.min(at.index, list.length), 0, block)
  return setList(doc, at.slot, list)
}

function updateBlock(
  doc: EmailDocument,
  id: string,
  patch: Partial<EmailBlock>
): EmailDocument {
  return {
    ...doc,
    blocks: mapBlocks(
      doc.blocks,
      id,
      (b) => ({ ...b, ...patch }) as EmailBlock
    ),
  }
}

/** The kind of list a slot is, for the nesting rules. */
function slotKind(
  doc: EmailDocument,
  slot: Slot
): "root" | "section" | "column" {
  if (slot.parent === null) return "root"
  return findBlock(doc.blocks, slot.parent)?.type === "section"
    ? "section"
    : "column"
}

/** Sections go into the email only, columns into the email or a section, the rest anywhere. */
function allowed(type: EmailBlockType, kind: "root" | "section" | "column") {
  if (type === "section") return kind === "root"
  if (type === "columns") return kind !== "column"
  return true
}

/** Every place a block of `type` may go, in reading order (for keyboard moves). */
function dropPositions(doc: EmailDocument, type: EmailBlockType): Position[] {
  const out: Position[] = []
  const walk = (list: EmailBlock[], slot: Slot) => {
    const ok = allowed(type, slotKind(doc, slot))
    list.forEach((b, index) => {
      if (ok) out.push({ slot, index })
      if (b.type === "section") walk(b.children, { parent: b.id, column: 0 })
      if (b.type === "columns")
        b.columns.forEach((col, c) => walk(col, { parent: b.id, column: c }))
    })
    if (ok) out.push({ slot, index: list.length })
  }
  walk(doc.blocks, ROOT)
  return out
}

/** A deep copy with fresh ids. */
function cloneBlock(block: EmailBlock): EmailBlock {
  const copy = structuredClone(block)
  const renew = (b: EmailBlock) => {
    b.id = newId(b.type)
    if (b.type === "section") b.children.forEach(renew)
    if (b.type === "columns") b.columns.forEach((col) => col.forEach(renew))
  }
  renew(copy)
  return copy
}

function newBlock(
  kind: EmailPaletteKind,
  labels: EmailBuilderLabels
): EmailBlock {
  const text = (): EmailLeafBlock => ({
    id: newId("text"),
    type: "text",
    html: labels.newText,
    padding: [0, 0, 0, 0],
  })
  switch (kind) {
    case "section":
      return {
        id: newId("section"),
        type: "section",
        background: "#f4f4f5",
        radius: 8,
        children: [
          {
            id: newId("text"),
            type: "text",
            html: labels.newText,
          },
        ],
      }
    case "columns-2":
    case "columns-3":
      return {
        id: newId("columns"),
        type: "columns",
        padding: [8, 24, 8, 24],
        gap: 16,
        columns: Array.from({ length: kind === "columns-2" ? 2 : 3 }, text).map(
          (b) => [b]
        ),
      }
    case "heading":
      return {
        id: newId("heading"),
        type: "heading",
        text: labels.newHeading,
        level: 2,
      }
    case "text":
      return { id: newId("text"), type: "text", html: labels.newText }
    case "image":
      return { id: newId("image"), type: "image", src: "", alt: "" }
    case "button":
      return {
        id: newId("button"),
        type: "button",
        label: labels.newButton,
        href: "https://",
        color: "#18181b",
        textColor: "#ffffff",
        radius: 6,
      }
    case "divider":
      return { id: newId("divider"), type: "divider", color: "#e4e4e7" }
    case "spacer":
      return { id: newId("spacer"), type: "spacer", height: 24 }
    case "social":
      return {
        id: newId("social"),
        type: "social",
        align: "center",
        links: [
          { label: "Mastodon", href: "https://mastodon.social/" },
          { label: "GitHub", href: "https://github.com/" },
        ],
      }
    case "footer":
      return {
        id: newId("footer"),
        type: "footer",
        text: labels.newFooterText,
        address: labels.newFooterAddress,
        unsubscribeLabel: labels.newUnsubscribe,
        unsubscribeUrl: "{{unsubscribe_url}}",
        align: "center",
      }
    case "html":
      return {
        id: newId("html"),
        type: "html",
        html: '<p style="margin:0;">Custom HTML</p>',
      }
  }
}

function typeName(block: EmailBlock, labels: EmailBuilderLabels) {
  return labels.blockTypes[block.type]
}

// ─── History ────────────────────────────────────────────────────────────────────────────────

interface History {
  past: EmailDocument[]
  present: EmailDocument
  future: EmailDocument[]
  /** Consecutive edits of the same field within a moment merge into one undo step. */
  key?: string
  at: number
}

const HISTORY_LIMIT = 100

// ─── Small controls ─────────────────────────────────────────────────────────────────────────

function Field({
  label,
  hint,
  children,
  htmlFor,
}: {
  label: string
  hint?: string
  children: React.ReactNode
  htmlFor?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={htmlFor} className="text-xs text-muted-foreground">
        {label}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

function ColorField({
  label,
  value,
  onChange,
  optional,
  noneLabel,
}: {
  label: string
  value: string | undefined
  onChange: (value: string | undefined) => void
  optional?: boolean
  noneLabel: string
}) {
  const id = React.useId()
  return (
    <Field label={label} htmlFor={id}>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={label}
          value={value && /^#[0-9a-f]{6}$/i.test(value) ? value : "#ffffff"}
          onChange={(e) => onChange(e.target.value)}
          className="size-8 shrink-0 cursor-pointer rounded-md border bg-background p-0.5"
        />
        <Input
          id={id}
          value={value ?? ""}
          placeholder={optional ? noneLabel : "#000000"}
          onChange={(e) => onChange(e.target.value || undefined)}
          className="h-8 font-mono text-xs"
          spellCheck={false}
        />
        {optional && value && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => onChange(undefined)}
            aria-label={`${label}: ${noneLabel}`}
          >
            <XIcon />
          </Button>
        )}
      </div>
    </Field>
  )
}

function NumberField({
  label,
  value,
  onChange,
  min = 0,
  max = 999,
  placeholder,
}: {
  label: string
  value: number | undefined
  onChange: (value: number | undefined) => void
  min?: number
  max?: number
  placeholder?: string
}) {
  const id = React.useId()
  return (
    <Field label={label} htmlFor={id}>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) =>
          onChange(e.target.value === "" ? undefined : Number(e.target.value))
        }
        className="h-8"
      />
    </Field>
  )
}

function MergeTagMenu({
  tags,
  label,
  onInsert,
}: {
  tags: EmailMergeTag[]
  label: string
  onInsert: (token: string) => void
}) {
  if (!tags.length) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            title={label}
          />
        }
      >
        <BracesIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        {tags.map((t) => (
          <DropdownMenuItem
            key={t.key}
            onClick={() => onInsert(`{{${t.key}}}`)}
          >
            <span className="flex-1">{t.label}</span>
            <code className="text-xs text-muted-foreground">{`{{${t.key}}}`}</code>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** A text input with a merge tag menu that inserts at the caret. */
function TextField({
  label,
  value,
  onChange,
  tags,
  tagLabel,
  multiline,
  hint,
  mono,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  tags?: EmailMergeTag[]
  tagLabel: string
  multiline?: boolean
  hint?: string
  mono?: boolean
}) {
  const id = React.useId()
  const ref = React.useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const insert = (token: string) => {
    const el = ref.current
    const start = el?.selectionStart ?? value.length
    const end = el?.selectionEnd ?? value.length
    onChange(value.slice(0, start) + token + value.slice(end))
    requestAnimationFrame(() => {
      el?.focus()
      el?.setSelectionRange(start + token.length, start + token.length)
    })
  }
  return (
    <Field label={label} htmlFor={id} hint={hint}>
      <div className="flex items-start gap-1">
        {multiline ? (
          <Textarea
            ref={ref}
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={mono ? 8 : 3}
            spellCheck={!mono}
            className={cn("min-h-16 text-sm", mono && "font-mono text-xs")}
          />
        ) : (
          <Input
            ref={ref}
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="h-8"
          />
        )}
        {tags && (
          <MergeTagMenu tags={tags} label={tagLabel} onInsert={insert} />
        )}
      </div>
    </Field>
  )
}

function AlignField({
  value,
  onChange,
  labels,
}: {
  value: EmailAlign | undefined
  onChange: (value: EmailAlign) => void
  labels: EmailBuilderLabels
}) {
  const options: { value: EmailAlign; label: string }[] = [
    { value: "left", label: labels.left },
    { value: "center", label: labels.center },
    { value: "right", label: labels.right },
  ]
  return (
    <Choice
      label={labels.align}
      value={value ?? "left"}
      options={options}
      onChange={onChange}
    />
  )
}

/** A row of toggle buttons for one choice. */
function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div
        role="group"
        aria-label={label}
        className="inline-flex w-full rounded-lg border bg-muted/40 p-0.5"
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className="flex-1 rounded-md px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-background aria-pressed:font-medium aria-pressed:shadow-sm"
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/** The rich text of a text block: Tiptap with bold, italic, links and lists. */
function RichTextField({
  html,
  onChange,
  labels,
  tags,
}: {
  html: string
  onChange: (html: string) => void
  labels: EmailBuilderLabels
  tags: EmailMergeTag[]
}) {
  const [href, setHref] = React.useState("")
  const [linkOpen, setLinkOpen] = React.useState(false)
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        underline: false,
        link: { openOnClick: false, autolink: true },
      }),
    ],
    content: html,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        "aria-label": labels.text,
        "aria-multiline": "true",
        role: "textbox",
        class:
          "min-h-28 px-3 py-2 text-sm leading-relaxed outline-none [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1 [&_ul]:list-disc [&_ul]:pl-5",
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
  })
  const marks = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: !!e?.isActive("bold"),
      italic: !!e?.isActive("italic"),
      link: !!e?.isActive("link"),
      bulletList: !!e?.isActive("bulletList"),
      orderedList: !!e?.isActive("orderedList"),
      href: (e?.getAttributes("link").href as string | undefined) ?? "",
    }),
  })
  const tool = (
    label: string,
    Icon: LucideIcon,
    active: boolean | undefined,
    run: () => void
  ) => (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      aria-pressed={active ?? false}
      className="aria-pressed:bg-muted"
      onMouseDown={(e) => e.preventDefault()}
      onClick={run}
    >
      <Icon />
    </Button>
  )
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">
        {labels.text}
      </span>
      <div className="rounded-lg border bg-background focus-within:ring-2 focus-within:ring-ring/50">
        <div
          role="toolbar"
          aria-label={labels.text}
          className="flex flex-wrap items-center gap-0.5 border-b p-1"
        >
          {tool(labels.bold, BoldIcon, marks?.bold, () =>
            editor?.chain().focus().toggleBold().run()
          )}
          {tool(labels.italic, ItalicIcon, marks?.italic, () =>
            editor?.chain().focus().toggleItalic().run()
          )}
          <Popover
            open={linkOpen}
            onOpenChange={(open) => {
              setLinkOpen(open)
              if (open) setHref(marks?.href ?? "")
            }}
          >
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={labels.link}
                  title={labels.link}
                  aria-pressed={marks?.link ?? false}
                  className="aria-pressed:bg-muted"
                />
              }
            >
              <LinkIcon />
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72 gap-2 p-3">
              <Label htmlFor="eb-link-url" className="text-xs">
                {labels.linkUrl}
              </Label>
              <Input
                id="eb-link-url"
                value={href}
                placeholder="https://"
                onChange={(e) => setHref(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return
                  e.preventDefault()
                  editor
                    ?.chain()
                    .focus()
                    .extendMarkRange("link")
                    .setLink({ href })
                    .run()
                  setLinkOpen(false)
                }}
                className="h-8"
              />
              <div className="flex justify-end gap-2">
                {marks?.link && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      editor
                        ?.chain()
                        .focus()
                        .extendMarkRange("link")
                        .unsetLink()
                        .run()
                      setLinkOpen(false)
                    }}
                  >
                    {labels.unlink}
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  disabled={!href.trim()}
                  onClick={() => {
                    editor
                      ?.chain()
                      .focus()
                      .extendMarkRange("link")
                      .setLink({ href: href.trim() })
                      .run()
                    setLinkOpen(false)
                  }}
                >
                  {labels.apply}
                </Button>
              </div>
            </PopoverContent>
          </Popover>
          {tool(labels.bulletList, ListIcon, marks?.bulletList, () =>
            editor?.chain().focus().toggleBulletList().run()
          )}
          {tool(labels.orderedList, ListOrderedIcon, marks?.orderedList, () =>
            editor?.chain().focus().toggleOrderedList().run()
          )}
          <span className="flex-1" />
          <MergeTagMenu
            tags={tags}
            label={labels.mergeTags}
            onInsert={(token) =>
              editor?.chain().focus().insertContent(token).run()
            }
          />
        </div>
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}

// ─── Builder ────────────────────────────────────────────────────────────────────────────────

/** A keyboard move in progress: the document without the block, and where it may go. */
interface KeyboardMove {
  block: EmailBlock
  base: EmailDocument
  positions: Position[]
  at: number
  /** Where it started (null for a new block from the palette). */
  origin: number | null
}

type Drag =
  { kind: "new"; palette: EmailPaletteKind } | { kind: "move"; id: string }

export interface EmailBuilderProps {
  /** The email to start with (uncontrolled); an empty email by default. */
  defaultValue?: EmailDocument
  /** Called with the email after every change (also undo and redo). */
  onChange?: (doc: EmailDocument) => void
  /** Adds the save button; receives the email as JSON. */
  onSave?: (doc: EmailDocument) => void
  /** Templates the templates menu loads (undoable). */
  templates?: EmailTemplate[]
  /** The merge tags of the insert menus and the preview's sample values. */
  mergeTags?: EmailMergeTag[]
  /** Posts the email as JSON under this name inside a form (e.g. a campaign editor). */
  name?: string
  /** Texts; see `EMAIL_BUILDER_LABELS`. */
  labels?: Partial<EmailBuilderLabels>
  /** Classes for the root. */
  className?: string
}

/**
 * A visual email builder: drag blocks (section, columns, heading, rich text, image, button,
 * divider, spacer, social links, footer with unsubscribe link and postal address, raw HTML) from
 * the palette onto the canvas, reorder them by drag and drop, by keyboard (Space or Enter on a
 * handle picks a block up, the arrow keys move it, Space or Enter drops, Escape cancels; a live
 * region announces each step) or with the move up/down buttons, and edit them in the properties
 * panel. Undo/redo, duplicate/delete, desktop/mobile preview of the rendered email (sandboxed
 * iframe) and its plain-text part, `{{first_name}}`-style merge tags, templates (`templates`) and
 * `onSave(json)`. The JSON renders to email-safe HTML with `renderEmail()` from `email-render`.
 * Below 900 px of width it becomes one column with the blocks and properties in sheets.
 */
export function EmailBuilder({
  defaultValue,
  onChange,
  onSave,
  templates = [],
  mergeTags = EMAIL_MERGE_TAGS,
  name,
  labels: custom,
  className,
}: EmailBuilderProps) {
  const labels: EmailBuilderLabels = {
    ...EMAIL_BUILDER_LABELS,
    ...custom,
    blockTypes: { ...EMAIL_BUILDER_LABELS.blockTypes, ...custom?.blockTypes },
  }
  const baseId = React.useId()
  const [history, setHistory] = React.useState<History>(() => ({
    past: [],
    present: defaultValue ?? createEmailDocument(),
    future: [],
    at: 0,
  }))
  /** Bumped on undo, redo and template loads, so uncontrolled editors take the new content. */
  const [revision, setRevision] = React.useState(0)
  const [selected, setSelected] = React.useState<string | null>(null)
  const [view, setView] = React.useState<"edit" | "preview" | "text">("edit")
  const [device, setDevice] = React.useState<"desktop" | "mobile">("desktop")
  const [drag, setDrag] = React.useState<Drag | null>(null)
  const [over, setOver] = React.useState<Position | null>(null)
  const [kb, setKb] = React.useState<KeyboardMove | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const [wide, setWide] = React.useState(false)
  const [sheet, setSheet] = React.useState<"palette" | "properties" | null>(
    null
  )
  const root = React.useRef<HTMLDivElement | null>(null)
  const pickedByKey = React.useRef(false)

  const measure = React.useCallback((el: HTMLDivElement | null) => {
    root.current = el
    if (!el) return
    const observer = new ResizeObserver(([entry]) =>
      setWide(entry.contentRect.width >= 900)
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const present = history.present
  /** What the canvas shows: during a keyboard move the block at its tentative place. */
  const doc = kb ? insertBlock(kb.base, kb.block, kb.positions[kb.at]) : present
  const settings = emailSettings(doc)
  const selectedBlock = selected ? findBlock(doc.blocks, selected) : undefined
  const announce = (text: string) =>
    // A changed string is read even when the same text repeats.
    setAnnouncement((prev) => (prev === text ? `${text} ` : text))

  const commit = (next: EmailDocument, key?: string) => {
    setHistory((h) => {
      const now = Date.now()
      if (key && h.key === key && now - h.at < 1200)
        return { ...h, present: next, future: [], at: now }
      return {
        past: [...h.past, h.present].slice(-HISTORY_LIMIT),
        present: next,
        future: [],
        key,
        at: now,
      }
    })
    onChange?.(next)
  }
  const undo = () => {
    const prev = history.past[history.past.length - 1]
    if (!prev) return
    setHistory({
      past: history.past.slice(0, -1),
      present: prev,
      future: [history.present, ...history.future],
      at: 0,
    })
    setRevision((r) => r + 1)
    onChange?.(prev)
    announce(labels.undone)
  }
  const redo = () => {
    const next = history.future[0]
    if (!next) return
    setHistory({
      past: [...history.past, history.present],
      present: next,
      future: history.future.slice(1),
      at: 0,
    })
    setRevision((r) => r + 1)
    onChange?.(next)
    announce(labels.redone)
  }

  const containerName = (d: EmailDocument, slot: Slot) => {
    if (slot.parent === null) return labels.root
    const parent = findBlock(d.blocks, slot.parent)
    if (parent?.type === "columns")
      return `${labels.blockTypes.columns}, ${fmt(labels.column, { n: slot.column + 1 })}`
    return labels.blockTypes.section
  }
  const describe = (d: EmailDocument, at: Position) => ({
    position: at.index + 1,
    count: listOf(d, at.slot).length,
    container: containerName(d, at.slot),
  })
  const focusHandle = (id: string) =>
    requestAnimationFrame(() =>
      root.current
        ?.querySelector<HTMLElement>(`[data-eb-handle="${CSS.escape(id)}"]`)
        ?.focus()
    )

  const patch = (id: string, p: Partial<EmailBlock>, field?: string) =>
    commit(updateBlock(present, id, p), field ? `${id}:${field}` : undefined)
  const patchSettings = (p: Partial<EmailSettings>, field: string) =>
    commit(
      { ...present, settings: { ...present.settings, ...p } },
      `settings:${field}`
    )

  /** Where a new block goes without a drop target: after the selection, else at the end. */
  const insertionPoint = (type: EmailBlockType): Position => {
    const positions = dropPositions(present, type)
    if (selected) {
      const at = locate(present, selected)
      if (at) {
        const after = positions.find(
          (p) => sameSlot(p.slot, at.slot) && p.index === at.index + 1
        )
        if (after) return after
        // A section inside a column: after the outermost block around the selection.
        let parent = at.slot.parent
        while (parent) {
          const pos = locate(present, parent)
          if (!pos) break
          const hit = positions.find(
            (p) => sameSlot(p.slot, pos.slot) && p.index === pos.index + 1
          )
          if (hit) return hit
          parent = pos.slot.parent
        }
      }
    }
    return { slot: ROOT, index: present.blocks.length }
  }

  const addBlock = (kind: EmailPaletteKind, at?: Position) => {
    const block = newBlock(kind, labels)
    commit(insertBlock(present, block, at ?? insertionPoint(block.type)))
    setSelected(block.id)
    announce(fmt(labels.added, { type: typeName(block, labels) }))
    return block
  }

  const moveTo = (id: string, at: Position) => {
    const from = locate(present, id)
    const block = findBlock(present.blocks, id)
    if (!from || !block) return
    if (!allowed(block.type, slotKind(present, at.slot))) return
    let index = at.index
    if (sameSlot(from.slot, at.slot) && from.index < index) index -= 1
    if (sameSlot(from.slot, at.slot) && from.index === index) return
    const base = removeBlock(present, id)
    const next = insertBlock(base, block, { slot: at.slot, index })
    commit(next)
    const d = describe(next, { slot: at.slot, index })
    announce(fmt(labels.dropped, { type: typeName(block, labels), ...d }))
  }

  const step = (id: string, delta: -1 | 1) => {
    const at = locate(present, id)
    if (!at) return
    const list = listOf(present, at.slot)
    const to = at.index + delta
    if (to < 0 || to >= list.length) return
    const next = list.slice()
    const [b] = next.splice(at.index, 1)
    next.splice(to, 0, b)
    const updated = setList(present, at.slot, next)
    commit(updated)
    const d = describe(updated, { slot: at.slot, index: to })
    announce(fmt(labels.moved, { type: typeName(b, labels), ...d }))
  }

  const duplicate = (id: string) => {
    const at = locate(present, id)
    const block = findBlock(present.blocks, id)
    if (!at || !block) return
    const copy = cloneBlock(block)
    commit(insertBlock(present, copy, { slot: at.slot, index: at.index + 1 }))
    setSelected(copy.id)
    announce(fmt(labels.duplicated, { type: typeName(block, labels) }))
  }

  const remove = (id: string) => {
    const block = findBlock(present.blocks, id)
    if (!block) return
    const at = locate(present, id)
    const next = removeBlock(present, id)
    commit(next)
    setSelected(null)
    announce(fmt(labels.removed, { type: typeName(block, labels) }))
    // The focus goes to the neighbouring block, else the canvas.
    const list = at ? listOf(next, at.slot) : []
    const neighbour = list[Math.min(at?.index ?? 0, list.length - 1)]
    if (neighbour) focusHandle(neighbour.id)
    else
      requestAnimationFrame(() =>
        root.current?.querySelector<HTMLElement>("[data-eb-canvas]")?.focus()
      )
  }

  // Keyboard moves ------------------------------------------------------------------------

  const startKeyboardMove = (block: EmailBlock, isNew: boolean) => {
    const base = isNew ? present : removeBlock(present, block.id)
    const positions = dropPositions(base, block.type)
    let at: number
    if (isNew) {
      const point = insertionPoint(block.type)
      at = Math.max(
        0,
        positions.findIndex(
          (p) => sameSlot(p.slot, point.slot) && p.index === point.index
        )
      )
    } else {
      const from = locate(present, block.id)
      at = Math.max(
        0,
        positions.findIndex(
          (p) => from && sameSlot(p.slot, from.slot) && p.index === from.index
        )
      )
    }
    setKb({ block, base, positions, at, origin: isNew ? null : at })
    setSelected(block.id)
    setView("edit")
    setSheet(null)
    const shown = insertBlock(base, block, positions[at])
    announce(
      fmt(labels.pickedUp, {
        type: typeName(block, labels),
        ...describe(shown, positions[at]),
      })
    )
    focusHandle(block.id)
  }

  const keyboardMoveKey = (e: React.KeyboardEvent) => {
    if (!kb) return
    const name = typeName(kb.block, labels)
    const last = kb.positions.length - 1
    const go = (at: number) => {
      e.preventDefault()
      e.stopPropagation()
      const next = Math.min(last, Math.max(0, at))
      setKb({ ...kb, at: next })
      const shown = insertBlock(kb.base, kb.block, kb.positions[next])
      announce(
        fmt(labels.moved, {
          type: name,
          ...describe(shown, kb.positions[next]),
        })
      )
      focusHandle(kb.block.id)
    }
    switch (e.key) {
      case "ArrowUp":
      case "ArrowLeft":
        return go(kb.at - 1)
      case "ArrowDown":
      case "ArrowRight":
        return go(kb.at + 1)
      case "Home":
        return go(0)
      case "End":
        return go(last)
      case "Enter":
      case " ":
      case "Tab": {
        // Tab drops the block where it is and moves on.
        if (e.key !== "Tab") {
          e.preventDefault()
          e.stopPropagation()
        }
        const at = kb.positions[kb.at]
        const next = insertBlock(kb.base, kb.block, at)
        setKb(null)
        if (kb.origin !== kb.at) commit(next)
        announce(fmt(labels.dropped, { type: name, ...describe(next, at) }))
        if (e.key !== "Tab") focusHandle(kb.block.id)
        return
      }
      case "Escape": {
        e.preventDefault()
        e.stopPropagation()
        setKb(null)
        if (kb.origin === null) {
          setSelected(null)
          announce(fmt(labels.cancelledNew, { type: name }))
          return
        }
        const from = locate(present, kb.block.id)
        announce(
          fmt(labels.cancelled, {
            type: name,
            position: (from?.index ?? 0) + 1,
            container: from ? containerName(present, from.slot) : labels.root,
          })
        )
        focusHandle(kb.block.id)
        return
      }
      default:
        if (e.key.length === 1) e.preventDefault()
    }
  }

  // Mouse drag and drop -------------------------------------------------------------------

  const dragType = (d: Drag | null): EmailBlockType | null => {
    if (!d) return null
    if (d.kind === "new")
      return d.palette.startsWith("columns")
        ? "columns"
        : (d.palette as EmailBlockType)
    return findBlock(present.blocks, d.id)?.type ?? null
  }
  const currentType = dragType(drag)
  const canDropIn = (slot: Slot) =>
    currentType !== null && allowed(currentType, slotKind(present, slot))

  const finishDrop = (at: Position) => {
    if (!drag) return
    if (drag.kind === "new") addBlock(drag.palette, at)
    else moveTo(drag.id, at)
    setDrag(null)
    setOver(null)
  }

  const rowDrag = (slot: Slot, index: number) => ({
    onDragOver: (e: React.DragEvent<HTMLElement>) => {
      if (!canDropIn(slot)) return
      e.preventDefault()
      e.stopPropagation()
      e.dataTransfer.dropEffect = drag?.kind === "new" ? "copy" : "move"
      const rect = e.currentTarget.getBoundingClientRect()
      const at = e.clientY > rect.top + rect.height / 2 ? index + 1 : index
      if (!over || !sameSlot(over.slot, slot) || over.index !== at)
        setOver({ slot, index: at })
    },
    onDrop: (e: React.DragEvent<HTMLElement>) => {
      if (!canDropIn(slot) || !over) return
      e.preventDefault()
      e.stopPropagation()
      finishDrop(over)
    },
  })

  const emptyDrag = (slot: Slot) => ({
    onDragOver: (e: React.DragEvent<HTMLElement>) => {
      if (!canDropIn(slot)) return
      e.preventDefault()
      e.stopPropagation()
      if (!over || !sameSlot(over.slot, slot)) setOver({ slot, index: 0 })
    },
    onDrop: (e: React.DragEvent<HTMLElement>) => {
      if (!canDropIn(slot)) return
      e.preventDefault()
      e.stopPropagation()
      finishDrop({ slot, index: 0 })
    },
  })

  // Rendering ----------------------------------------------------------------------------

  const canvasWidth = device === "mobile" ? MOBILE_WIDTH : settings.width
  const indicator = (slot: Slot, index: number) =>
    drag && over && sameSlot(over.slot, slot) && over.index === index ? (
      <div
        aria-hidden
        className="pointer-events-none relative z-10 -my-px h-0.5 rounded-full bg-primary"
      />
    ) : null

  const renderList = (
    slot: Slot,
    blocks: EmailBlock[],
    width: number
  ): React.ReactNode => {
    if (!blocks.length)
      return (
        <div
          {...emptyDrag(slot)}
          className={cn(
            "m-2 flex min-h-16 items-center justify-center rounded-md border border-dashed px-3 py-4 text-center text-xs text-muted-foreground",
            drag &&
              canDropIn(slot) &&
              "border-primary bg-primary/5 text-foreground"
          )}
        >
          {slot.parent === null ? labels.empty : labels.dropHere}
        </div>
      )
    return (
      <>
        {blocks.map((b, i) => (
          <React.Fragment key={b.id}>
            {indicator(slot, i)}
            {renderBlock(b, slot, i, blocks.length, width)}
          </React.Fragment>
        ))}
        {indicator(slot, blocks.length)}
      </>
    )
  }

  const renderBlock = (
    block: EmailBlock,
    slot: Slot,
    index: number,
    count: number,
    width: number
  ) => {
    const isSelected = selected === block.id
    const isMoving = kb?.block.id === block.id
    const name = typeName(block, labels)
    const [pt, pr, pb, pl] = blockPadding(block)
    let content: React.ReactNode
    if (block.type === "section") {
      const inner = width - pl - pr
      content = (
        <div style={{ padding: `${pt}px ${pr}px ${pb}px ${pl}px` }}>
          <div
            style={{
              background: block.background,
              borderRadius: block.radius,
              border: block.borderColor
                ? `1px solid ${block.borderColor}`
                : undefined,
            }}
            className="min-h-8"
          >
            {renderList({ parent: block.id, column: 0 }, block.children, inner)}
          </div>
        </div>
      )
    } else if (block.type === "columns") {
      const inner = width - pl - pr
      const gap = block.gap ?? 16
      const widths =
        block.widths?.length === block.columns.length
          ? block.widths
          : block.columns.map(() => 1)
      content = (
        <div
          style={
            {
              padding: `${pt}px ${pr}px ${pb}px ${pl}px`,
              background: block.background,
              "--eb-cols": widths.map((w) => `minmax(0,${w}fr)`).join(" "),
              gap,
            } as React.CSSProperties
          }
          className={cn(
            "grid grid-cols-1",
            "@[30rem]/canvas:[grid-template-columns:var(--eb-cols)]",
            block.valign === "middle" && "items-center"
          )}
        >
          {block.columns.map((col, c) => (
            <div
              key={c}
              className="min-w-0 rounded-sm outline-1 outline-border/60 outline-dashed"
            >
              {renderList(
                { parent: block.id, column: c },
                col,
                Math.floor(inner / block.columns.length)
              )}
            </div>
          ))}
        </div>
      )
    } else {
      const html = renderEmailBlockHtml(block, settings, width)
      content =
        block.type === "image" && !block.src ? (
          <div className="flex items-center justify-center p-2">
            <div className="flex h-28 w-full flex-col items-center justify-center gap-1 rounded-md border border-dashed bg-muted/40 text-xs text-muted-foreground">
              <ImageIcon className="size-5" aria-hidden />
              {labels.imagePlaceholder}
            </div>
          </div>
        ) : (
          <div
            // The renderer's output: escaped text, sanitised rich text and cleaned raw HTML.
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )
    }
    return (
      <div
        data-eb-block={block.id}
        {...rowDrag(slot, index)}
        onClick={(e) => {
          e.stopPropagation()
          setSelected(block.id)
        }}
        className={cn(
          "relative outline-offset-[-1px] hover:outline-1 hover:outline-primary/40 hover:outline-dashed [&:hover:not(:has([data-eb-block]:hover))>[data-eb-toolbar]]:opacity-100",
          isSelected &&
            "outline-2 outline-primary outline-solid hover:outline-2 hover:outline-solid",
          isMoving && "outline-2 outline-primary outline-dashed",
          drag?.kind === "move" && drag.id === block.id && "opacity-40"
        )}
      >
        <div
          data-eb-toolbar
          className={cn(
            "absolute top-1 right-1 z-20 flex items-center gap-0.5 rounded-md border bg-background/95 p-0.5 text-foreground shadow-sm",
            !isSelected && !isMoving && "opacity-0 focus-within:opacity-100"
          )}
        >
          <button
            type="button"
            data-eb-handle={block.id}
            draggable
            aria-label={fmt(labels.move, { type: name })}
            aria-describedby={`${baseId}-instructions`}
            aria-pressed={isMoving}
            onDragStart={(e) => {
              e.stopPropagation()
              e.dataTransfer.effectAllowed = "move"
              e.dataTransfer.setData(DRAG_TYPE, block.id)
              const row = (e.currentTarget as HTMLElement).closest(
                "[data-eb-block]"
              )
              if (row) e.dataTransfer.setDragImage(row, 16, 16)
              setDrag({ kind: "move", id: block.id })
              setSelected(block.id)
            }}
            onDragEnd={() => {
              setDrag(null)
              setOver(null)
            }}
            onKeyDown={(e) => {
              if (kb) return
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                e.stopPropagation()
                startKeyboardMove(block, false)
              }
            }}
            onClick={(e) => {
              e.stopPropagation()
              setSelected(block.id)
            }}
            className="flex size-6 cursor-grab items-center justify-center rounded text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            <GripVerticalIcon className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label={fmt(labels.select, { type: name })}
            aria-pressed={isSelected}
            onClick={(e) => {
              e.stopPropagation()
              setSelected(block.id)
              if (!wide) setSheet("properties")
            }}
            className="rounded px-1.5 py-0.5 text-[11px] font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            {name}
          </button>
          {isSelected && !isMoving && (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={labels.moveUp}
                title={labels.moveUp}
                disabled={index === 0}
                onClick={(e) => {
                  e.stopPropagation()
                  step(block.id, -1)
                  focusHandle(block.id)
                }}
              >
                <ArrowUpIcon />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={labels.moveDown}
                title={labels.moveDown}
                disabled={index === count - 1}
                onClick={(e) => {
                  e.stopPropagation()
                  step(block.id, 1)
                  focusHandle(block.id)
                }}
              >
                <ArrowDownIcon />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={labels.duplicate}
                title={labels.duplicate}
                onClick={(e) => {
                  e.stopPropagation()
                  duplicate(block.id)
                }}
              >
                <CopyIcon />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={labels.remove}
                title={labels.remove}
                onClick={(e) => {
                  e.stopPropagation()
                  remove(block.id)
                }}
              >
                <Trash2Icon />
              </Button>
            </>
          )}
        </div>
        {block.type === "section" || block.type === "columns" ? (
          content
        ) : (
          // Links in the content must not take the focus or navigate.
          <div inert>{content}</div>
        )}
      </div>
    )
  }

  const palette = (
    <section
      aria-labelledby={`${baseId}-palette`}
      className="flex flex-col gap-2"
    >
      <h3
        id={`${baseId}-palette`}
        className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
      >
        {labels.palette}
      </h3>
      <ul className="grid grid-cols-2 gap-1">
        {EMAIL_PALETTE.map((kind) => {
          const Icon = ICONS[kind]
          return (
            <li key={kind}>
              <button
                type="button"
                draggable
                aria-label={fmt(labels.add, { type: labels.blockTypes[kind] })}
                aria-describedby={`${baseId}-instructions`}
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = "copy"
                  e.dataTransfer.setData(DRAG_TYPE, kind)
                  setDrag({ kind: "new", palette: kind })
                }}
                onDragEnd={() => {
                  setDrag(null)
                  setOver(null)
                }}
                onKeyDown={(e) => {
                  if (kb || (e.key !== "Enter" && e.key !== " ")) return
                  e.preventDefault()
                  pickedByKey.current = true
                  startKeyboardMove(newBlock(kind, labels), true)
                }}
                onClick={() => {
                  if (pickedByKey.current) {
                    pickedByKey.current = false
                    return
                  }
                  const block = addBlock(kind)
                  setSheet(null)
                  focusHandle(block.id)
                }}
                className="flex w-full cursor-grab flex-col items-center gap-1 rounded-md border bg-background px-2 py-2 text-center text-xs outline-none hover:border-foreground/30 hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon className="size-4 text-muted-foreground" aria-hidden />
                {labels.blockTypes[kind]}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )

  const properties = (
    <section
      aria-labelledby={`${baseId}-properties`}
      className="flex min-w-0 flex-col gap-4"
    >
      <div className="flex items-center gap-2">
        <h3
          id={`${baseId}-properties`}
          className="flex-1 text-xs font-medium tracking-wide text-muted-foreground uppercase"
        >
          {selectedBlock
            ? `${labels.properties}: ${typeName(selectedBlock, labels)}`
            : labels.document}
        </h3>
        {selectedBlock && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setSelected(null)}
          >
            {labels.document}
          </Button>
        )}
      </div>
      {selectedBlock ? (
        <BlockProperties
          key={`${selectedBlock.id}:${revision}`}
          block={selectedBlock}
          labels={labels}
          tags={mergeTags}
          onPatch={(p, field) => patch(selectedBlock.id, p, field)}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <TextField
            label={labels.preheader}
            hint={labels.preheaderHint}
            value={present.settings.preheader ?? ""}
            onChange={(v) => patchSettings({ preheader: v }, "preheader")}
            tags={mergeTags}
            tagLabel={labels.mergeTags}
          />
          <NumberField
            label={labels.contentWidth}
            value={present.settings.width}
            placeholder="600"
            min={320}
            max={640}
            onChange={(v) => patchSettings({ width: v }, "width")}
          />
          <Field label={labels.fontFamily} htmlFor={`${baseId}-font`}>
            <NativeSelect
              id={`${baseId}-font`}
              value={settings.fontFamily}
              onChange={(e) =>
                patchSettings({ fontFamily: e.target.value }, "font")
              }
            >
              {FONTS.map((f) => (
                <NativeSelectOption key={f.value} value={f.value}>
                  {f.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <NumberField
            label={labels.fontSize}
            value={present.settings.fontSize}
            placeholder="16"
            min={12}
            max={22}
            onChange={(v) => patchSettings({ fontSize: v }, "fontSize")}
          />
          <ColorField
            label={labels.pageBackground}
            value={present.settings.background}
            noneLabel={labels.none}
            onChange={(v) => patchSettings({ background: v }, "background")}
          />
          <ColorField
            label={labels.contentBackground}
            value={present.settings.contentBackground}
            noneLabel={labels.none}
            onChange={(v) =>
              patchSettings({ contentBackground: v }, "contentBackground")
            }
          />
          <ColorField
            label={labels.textColor}
            value={present.settings.textColor}
            noneLabel={labels.none}
            onChange={(v) => patchSettings({ textColor: v }, "textColor")}
          />
          <ColorField
            label={labels.linkColor}
            value={present.settings.linkColor}
            noneLabel={labels.none}
            onChange={(v) => patchSettings({ linkColor: v }, "linkColor")}
          />
          <p className="text-xs text-muted-foreground">{labels.noSelection}</p>
        </div>
      )}
    </section>
  )

  const values = sampleValues(mergeTags)

  return (
    <div
      ref={measure}
      data-slot="email-builder"
      onKeyDownCapture={keyboardMoveKey}
      onKeyDown={(e) => {
        const target = e.target as HTMLElement
        const typing =
          target.isContentEditable ||
          target instanceof HTMLTextAreaElement ||
          (target instanceof HTMLInputElement && target.type !== "checkbox")
        // Enter in a property field must not submit a surrounding form.
        if (e.key === "Enter" && target instanceof HTMLInputElement)
          e.preventDefault()
        if (typing || !(e.metaKey || e.ctrlKey)) return
        if (e.key.toLowerCase() === "z") {
          e.preventDefault()
          if (e.shiftKey) redo()
          else undo()
        } else if (e.key.toLowerCase() === "y") {
          e.preventDefault()
          redo()
        }
      }}
      onDragEnd={() => {
        setDrag(null)
        setOver(null)
      }}
      className={cn(
        "@container flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-3 text-card-foreground",
        className
      )}
    >
      {name && (
        <input type="hidden" name={name} value={JSON.stringify(present)} />
      )}
      <p id={`${baseId}-instructions`} className="sr-only">
        {labels.instructions}
      </p>
      <div aria-live="assertive" aria-atomic className="sr-only">
        {announcement}
      </div>

      <div
        role="toolbar"
        aria-label={labels.canvas}
        className="flex flex-wrap items-center gap-1.5"
      >
        {!wide && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSheet("palette")}
          >
            <PlusIcon data-icon="inline-start" />
            {labels.addBlock}
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button type="button" variant="outline" size="sm" />}
          >
            <LayoutTemplateIcon data-icon="inline-start" />
            {labels.templates}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            {templates.length ? (
              templates.map((t) => (
                <DropdownMenuItem
                  key={t.id}
                  onClick={() => {
                    commit(structuredClone(t.document))
                    setSelected(null)
                    setRevision((r) => r + 1)
                    announce(fmt(labels.loaded, { name: t.name }))
                  }}
                  className="flex-col items-start gap-0"
                >
                  <span className="font-medium">{t.name}</span>
                  {t.description && (
                    <span className="text-xs text-muted-foreground">
                      {t.description}
                    </span>
                  )}
                </DropdownMenuItem>
              ))
            ) : (
              <DropdownMenuItem disabled>{labels.noTemplates}</DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={labels.undo}
          title={`${labels.undo} (Ctrl+Z)`}
          disabled={!history.past.length}
          onClick={undo}
        >
          <UndoIcon />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={labels.redo}
          title={`${labels.redo} (Ctrl+Shift+Z)`}
          disabled={!history.future.length}
          onClick={redo}
        >
          <RedoIcon />
        </Button>
        <span className="flex-1" />
        <div
          role="group"
          aria-label={labels.view}
          className="inline-flex rounded-lg border bg-muted/40 p-0.5"
        >
          {(
            [
              ["edit", labels.edit],
              ["preview", labels.preview],
              ["text", labels.plainText],
            ] as const
          ).map(([value, text]) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => setView(value)}
              className="rounded-md px-2.5 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-background aria-pressed:font-medium aria-pressed:shadow-sm"
            >
              {text}
            </button>
          ))}
        </div>
        <div
          role="group"
          aria-label={labels.device}
          className="inline-flex rounded-lg border bg-muted/40 p-0.5"
        >
          {(
            [
              ["desktop", labels.desktop, MonitorIcon],
              ["mobile", labels.mobile, SmartphoneIcon],
            ] as const
          ).map(([value, text, Icon]) => (
            <button
              key={value}
              type="button"
              aria-pressed={device === value}
              aria-label={text}
              title={text}
              onClick={() => setDevice(value)}
              className="rounded-md px-2 py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-background aria-pressed:shadow-sm"
            >
              <Icon className="size-3.5" aria-hidden />
            </button>
          ))}
        </div>
        {!wide && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSheet("properties")}
          >
            <PanelRightIcon data-icon="inline-start" />
            {labels.properties}
          </Button>
        )}
        {onSave && (
          <Button
            type="button"
            size="sm"
            onClick={() => {
              onSave(present)
              announce(labels.saved)
            }}
          >
            <SaveIcon data-icon="inline-start" />
            {labels.save}
          </Button>
        )}
      </div>

      <div
        className={cn(
          "grid min-w-0 gap-3",
          wide && "grid-cols-[11rem_minmax(0,1fr)_17rem]"
        )}
      >
        {wide && <div className="flex flex-col gap-3">{palette}</div>}
        <div className="min-w-0 overflow-x-auto rounded-lg bg-muted/50 p-3">
          {view === "edit" ? (
            <div
              data-eb-canvas
              tabIndex={-1}
              aria-label={labels.canvas}
              role="region"
              onClick={() => setSelected(null)}
              onDragOver={(e) => {
                // Below the last block: append to the email.
                if (!canDropIn(ROOT)) return
                e.preventDefault()
                if (!over) setOver({ slot: ROOT, index: present.blocks.length })
              }}
              onDrop={(e) => {
                if (!canDropIn(ROOT) || !over) return
                e.preventDefault()
                finishDrop(over)
              }}
              style={{
                maxWidth: canvasWidth,
                background: settings.contentBackground,
                color: settings.textColor,
                fontFamily: settings.fontFamily,
              }}
              className="@container/canvas mx-auto min-h-72 w-full pb-8 shadow-sm outline-none"
            >
              {renderList(ROOT, doc.blocks, canvasWidth)}
            </div>
          ) : view === "preview" ? (
            <iframe
              title={labels.preview}
              sandbox=""
              srcDoc={renderEmailHtml(present, { values })}
              style={{ maxWidth: canvasWidth + 16 }}
              className="mx-auto block h-[70vh] min-h-96 w-full rounded-md border bg-white"
            />
          ) : (
            <pre className="mx-auto max-w-[37.5rem] overflow-x-auto rounded-md border bg-background p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
              {renderEmailText(present, { values })}
            </pre>
          )}
        </div>
        {wide && (
          <div className="flex min-w-0 flex-col gap-3 overflow-y-auto">
            {properties}
          </div>
        )}
      </div>

      {!wide && (
        <Sheet
          open={sheet !== null}
          onOpenChange={(open) => {
            if (!open) setSheet(null)
          }}
        >
          <SheetContent
            side={sheet === "palette" ? "left" : "right"}
            className="w-full gap-0 overflow-y-auto sm:max-w-sm"
          >
            <SheetHeader>
              <SheetTitle>
                {sheet === "palette" ? labels.addBlock : labels.properties}
              </SheetTitle>
            </SheetHeader>
            <div className="px-4 pb-6">
              {sheet === "palette" ? palette : properties}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  )
}

/** The fields of the selected block. */
function BlockProperties({
  block,
  labels,
  tags,
  onPatch,
}: {
  block: EmailBlock
  labels: EmailBuilderLabels
  tags: EmailMergeTag[]
  onPatch: (patch: Partial<EmailBlock>, field?: string) => void
}) {
  const set =
    <K extends string>(field: K) =>
    (value: unknown) =>
      onPatch({ [field]: value } as Partial<EmailBlock>, field)
  const padding = block.padding ?? EMAIL_DEFAULT_PADDING[block.type]
  const setPadding = (i: number, v: number | undefined) => {
    const next = [...padding] as EmailPadding
    next[i] = v ?? 0
    onPatch({ padding: next }, "padding")
  }
  const common = (
    <>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-xs font-medium text-muted-foreground">
          {labels.padding}
        </legend>
        <div className="grid grid-cols-4 gap-1.5">
          {[labels.top, labels.right, labels.bottom, labels.left].map(
            (side, i) => (
              <Input
                key={side}
                type="number"
                min={0}
                max={200}
                aria-label={`${labels.padding}: ${side}`}
                title={side}
                value={padding[i]}
                onChange={(e) =>
                  setPadding(
                    i,
                    e.target.value === "" ? undefined : Number(e.target.value)
                  )
                }
                className="h-8 px-2"
              />
            )
          )}
        </div>
      </fieldset>
      <ColorField
        label={labels.background}
        value={block.background}
        optional
        noneLabel={labels.none}
        onChange={set("background")}
      />
    </>
  )
  switch (block.type) {
    case "heading":
      return (
        <div className="flex flex-col gap-4">
          <TextField
            label={labels.text}
            value={block.text}
            onChange={set("text")}
            tags={tags}
            tagLabel={labels.mergeTags}
          />
          <Choice
            label={labels.level}
            value={String(block.level) as "1" | "2" | "3"}
            options={[
              { value: "1", label: "H1" },
              { value: "2", label: "H2" },
              { value: "3", label: "H3" },
            ]}
            onChange={(v) =>
              onPatch({ level: Number(v) as 1 | 2 | 3 }, "level")
            }
          />
          <AlignField
            value={block.align}
            onChange={set("align")}
            labels={labels}
          />
          <ColorField
            label={labels.color}
            value={block.color}
            optional
            noneLabel={labels.none}
            onChange={set("color")}
          />
          {common}
        </div>
      )
    case "text":
      return (
        <div className="flex flex-col gap-4">
          <RichTextField
            html={block.html}
            onChange={set("html")}
            labels={labels}
            tags={tags}
          />
          <AlignField
            value={block.align}
            onChange={set("align")}
            labels={labels}
          />
          <NumberField
            label={labels.fontSize}
            value={block.fontSize}
            min={10}
            max={40}
            placeholder="16"
            onChange={set("fontSize")}
          />
          <ColorField
            label={labels.color}
            value={block.color}
            optional
            noneLabel={labels.none}
            onChange={set("color")}
          />
          {common}
        </div>
      )
    case "image":
      return (
        <div className="flex flex-col gap-4">
          <TextField
            label={labels.src}
            value={block.src}
            onChange={set("src")}
            tagLabel={labels.mergeTags}
          />
          <TextField
            label={labels.alt}
            hint={labels.altHint}
            value={block.alt}
            onChange={set("alt")}
            tagLabel={labels.mergeTags}
          />
          <NumberField
            label={labels.width}
            value={block.width}
            min={16}
            max={640}
            onChange={set("width")}
          />
          <TextField
            label={labels.link}
            value={block.href ?? ""}
            onChange={(v) => onPatch({ href: v || undefined }, "href")}
            tags={tags}
            tagLabel={labels.mergeTags}
          />
          <AlignField
            value={block.align ?? "center"}
            onChange={set("align")}
            labels={labels}
          />
          {common}
        </div>
      )
    case "button":
      return (
        <div className="flex flex-col gap-4">
          <TextField
            label={labels.label}
            value={block.label}
            onChange={set("label")}
            tags={tags}
            tagLabel={labels.mergeTags}
          />
          <TextField
            label={labels.link}
            value={block.href}
            onChange={set("href")}
            tags={tags}
            tagLabel={labels.mergeTags}
          />
          <AlignField
            value={block.align ?? "center"}
            onChange={set("align")}
            labels={labels}
          />
          <ColorField
            label={labels.color}
            value={block.color}
            noneLabel={labels.none}
            onChange={set("color")}
          />
          <ColorField
            label={labels.textColor}
            value={block.textColor}
            noneLabel={labels.none}
            onChange={set("textColor")}
          />
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label={labels.radius}
              value={block.radius}
              max={40}
              onChange={set("radius")}
            />
            <NumberField
              label={labels.width}
              value={block.width}
              min={60}
              max={640}
              onChange={set("width")}
            />
          </div>
          <label className="flex items-center justify-between gap-2 text-sm">
            {labels.fullWidth}
            <Switch
              checked={block.fullWidth ?? false}
              onCheckedChange={(v) => onPatch({ fullWidth: v }, "fullWidth")}
            />
          </label>
          {common}
        </div>
      )
    case "divider":
      return (
        <div className="flex flex-col gap-4">
          <ColorField
            label={labels.color}
            value={block.color}
            noneLabel={labels.none}
            onChange={set("color")}
          />
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label={labels.thickness}
              value={block.thickness}
              min={1}
              max={12}
              placeholder="1"
              onChange={set("thickness")}
            />
            <NumberField
              label={labels.widthPercent}
              value={block.width}
              min={10}
              max={100}
              placeholder="100"
              onChange={set("width")}
            />
          </div>
          {common}
        </div>
      )
    case "spacer":
      return (
        <div className="flex flex-col gap-4">
          <NumberField
            label={labels.height}
            value={block.height}
            min={4}
            max={400}
            onChange={(v) => onPatch({ height: v ?? 24 }, "height")}
          />
          <ColorField
            label={labels.background}
            value={block.background}
            optional
            noneLabel={labels.none}
            onChange={set("background")}
          />
        </div>
      )
    case "social":
      return (
        <div className="flex flex-col gap-4">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5 text-xs font-medium text-muted-foreground">
              {labels.links}
            </legend>
            {block.links.map((l, i) => {
              const update = (p: Partial<typeof l>) =>
                onPatch(
                  {
                    links: block.links.map((x, j) =>
                      j === i ? { ...x, ...p } : x
                    ),
                  },
                  `links.${i}`
                )
              return (
                <div
                  key={i}
                  className="flex flex-col gap-1.5 rounded-md border p-2"
                >
                  <div className="flex items-center gap-1">
                    <Input
                      aria-label={labels.linkLabel}
                      placeholder={labels.linkLabel}
                      value={l.label}
                      onChange={(e) => update({ label: e.target.value })}
                      className="h-8"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`${labels.removeLink}: ${l.label}`}
                      onClick={() =>
                        onPatch({
                          links: block.links.filter((_, j) => j !== i),
                        })
                      }
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                  <Input
                    aria-label={labels.linkUrl}
                    placeholder="https://"
                    value={l.href}
                    onChange={(e) => update({ href: e.target.value })}
                    className="h-8"
                  />
                  <Input
                    aria-label={labels.icon}
                    placeholder={labels.icon}
                    value={l.icon ?? ""}
                    onChange={(e) =>
                      update({ icon: e.target.value || undefined })
                    }
                    className="h-8"
                  />
                </div>
              )
            })}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                onPatch({
                  links: [...block.links, { label: "Link", href: "https://" }],
                })
              }
            >
              <PlusIcon data-icon="inline-start" />
              {labels.addLink}
            </Button>
          </fieldset>
          <AlignField
            value={block.align ?? "center"}
            onChange={set("align")}
            labels={labels}
          />
          <ColorField
            label={labels.color}
            value={block.color}
            optional
            noneLabel={labels.none}
            onChange={set("color")}
          />
          {common}
        </div>
      )
    case "footer":
      return (
        <div className="flex flex-col gap-4">
          <TextField
            label={labels.footerText}
            value={block.text}
            onChange={set("text")}
            multiline
            tagLabel={labels.mergeTags}
          />
          <TextField
            label={labels.address}
            value={block.address}
            onChange={set("address")}
            multiline
            tagLabel={labels.mergeTags}
          />
          <TextField
            label={labels.unsubscribeLabel}
            value={block.unsubscribeLabel}
            onChange={set("unsubscribeLabel")}
            tagLabel={labels.mergeTags}
          />
          <TextField
            label={labels.unsubscribeUrl}
            value={block.unsubscribeUrl ?? "{{unsubscribe_url}}"}
            onChange={set("unsubscribeUrl")}
            tags={tags}
            tagLabel={labels.mergeTags}
          />
          <TextField
            label={labels.preferencesLabel}
            value={block.preferencesLabel ?? ""}
            onChange={set("preferencesLabel")}
            tagLabel={labels.mergeTags}
          />
          <TextField
            label={labels.preferencesUrl}
            value={block.preferencesUrl ?? ""}
            onChange={set("preferencesUrl")}
            tags={tags}
            tagLabel={labels.mergeTags}
          />
          <AlignField
            value={block.align ?? "center"}
            onChange={set("align")}
            labels={labels}
          />
          <ColorField
            label={labels.color}
            value={block.color}
            optional
            noneLabel={labels.none}
            onChange={set("color")}
          />
          {common}
        </div>
      )
    case "html":
      return (
        <div className="flex flex-col gap-4">
          <TextField
            label={labels.html}
            hint={labels.htmlHint}
            value={block.html}
            onChange={set("html")}
            multiline
            mono
            tags={tags}
            tagLabel={labels.mergeTags}
          />
          {common}
        </div>
      )
    case "columns":
      return (
        <ColumnsProperties
          block={block}
          labels={labels}
          onPatch={onPatch}
          common={common}
        />
      )
    case "section":
      return (
        <div className="flex flex-col gap-4">
          <ColorField
            label={labels.borderColor}
            value={block.borderColor}
            optional
            noneLabel={labels.none}
            onChange={set("borderColor")}
          />
          <NumberField
            label={labels.radius}
            value={block.radius}
            max={40}
            onChange={set("radius")}
          />
          {common}
        </div>
      )
  }
}

function ColumnsProperties({
  block,
  labels,
  onPatch,
  common,
}: {
  block: EmailColumnsBlock
  labels: EmailBuilderLabels
  onPatch: (patch: Partial<EmailBlock>, field?: string) => void
  common: React.ReactNode
}) {
  const count = block.columns.length
  const presets: { value: string; label: string; widths?: number[] }[] =
    count === 2
      ? [
          { value: "equal", label: labels.equal },
          { value: "1:2", label: "1 : 2", widths: [1, 2] },
          { value: "2:1", label: "2 : 1", widths: [2, 1] },
        ]
      : [
          { value: "equal", label: labels.equal },
          { value: "1:2:1", label: "1 : 2 : 1", widths: [1, 2, 1] },
        ]
  const current =
    presets.find((p) => p.widths?.join(":") === block.widths?.join(":"))
      ?.value ?? "equal"
  return (
    <div className="flex flex-col gap-4">
      <Choice
        label={labels.columnCount}
        value={String(count) as "2" | "3"}
        options={[
          { value: "2", label: "2" },
          { value: "3", label: "3" },
        ]}
        onChange={(v) => {
          const n = Number(v)
          if (n === count) return
          const columns =
            n > count
              ? [...block.columns, []]
              : // The third column's blocks move into the second.
                [block.columns[0], [...block.columns[1], ...block.columns[2]]]
          onPatch({ columns, widths: undefined })
        }}
      />
      <Choice
        label={labels.columnWidths}
        value={current}
        options={presets.map((p) => ({ value: p.value, label: p.label }))}
        onChange={(v) =>
          onPatch({ widths: presets.find((p) => p.value === v)?.widths })
        }
      />
      <Choice
        label={labels.valign}
        value={block.valign ?? "top"}
        options={[
          { value: "top", label: labels.top },
          { value: "middle", label: labels.middle },
        ]}
        onChange={(v) => onPatch({ valign: v })}
      />
      <NumberField
        label={labels.gap}
        value={block.gap}
        max={64}
        placeholder="16"
        onChange={(v) => onPatch({ gap: v }, "gap")}
      />
      {common}
    </div>
  )
}
