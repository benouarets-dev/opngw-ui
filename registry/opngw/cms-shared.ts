// Shared types and helpers of the @opngw CMS items (content type builder, entry list, entry
// editor, media library, SEO panel, localisation manager, …). The schema shape follows the usual
// headless CMS model: collections and singletons with typed, validated, optionally localised
// fields; groups that can repeat; and dynamic zones of blocks.
import * as React from "react"

/** The field types a content type can use. */
export type CmsFieldType =
  | "text"
  | "richtext"
  | "number"
  | "boolean"
  | "date"
  | "select"
  | "relation"
  | "media"
  | "slug"
  | "json"
  | "color"
  | "group"
  | "blocks"

/** One field of a content type, a group or a block. */
export interface CmsField {
  /** Stable id; survives renames. */
  id: string
  /** The API key (camelCase), the key in an entry's `data`. */
  name: string
  label: string
  type: CmsFieldType
  help?: string
  required?: boolean
  unique?: boolean
  /** One value per locale instead of one shared value. */
  localized?: boolean
  /** Text: minimum length; number: minimum value; repeater / blocks / many relations: minimum count. */
  min?: number
  /** Text: maximum length; number: maximum value; repeater / blocks / many relations: maximum count. */
  max?: number
  /** Text: a regular expression the value must match. */
  pattern?: string
  /** Text: a multi-line textarea instead of an input. */
  multiline?: boolean
  /** Number: integer only. */
  integer?: boolean
  /** Date: with a time of day. */
  withTime?: boolean
  /** Select: the options. */
  options?: string[]
  /** Select, relation, media: several values. */
  multiple?: boolean
  /** Relation: the id of the target content type. */
  relationTo?: string
  /** Slug: the field the slug is generated from. */
  slugFrom?: string
  /** Group: repeatable (a repeater) instead of a single nested object. */
  repeatable?: boolean
  /** Group: the nested fields. */
  fields?: CmsField[]
  /** Blocks (dynamic zone): the block types that can be added. */
  blocks?: CmsBlockType[]
  /** The default value of new entries. */
  defaultValue?: unknown
}

/** A block type of a dynamic zone (e.g. hero, quote, gallery). */
export interface CmsBlockType {
  id: string
  /** The `_type` written into each block value. */
  name: string
  label: string
  fields: CmsField[]
}

/** A content type: a collection of entries or a singleton (one entry). */
export interface CmsContentType {
  id: string
  /** The API id (plural for collections). */
  name: string
  label: string
  kind: "collection" | "singleton"
  description?: string
  /** The field shown as the entry title. */
  titleField?: string
  /** Drafts and publishing; off means entries are live when saved. */
  draftAndPublish?: boolean
  /** Locales enabled at all (fields still opt in with `localized`). */
  localized?: boolean
  fields: CmsField[]
}

/** The publishing state of an entry. */
export type CmsStatus =
  "draft" | "published" | "changed" | "scheduled" | "archived"

/** A person shown as author, editor or presence. */
export interface CmsPerson {
  id: string
  name: string
  email?: string
  avatar?: string
}

/** One entry (one locale) of a content type. */
export interface CmsEntry {
  id: string
  /** The id of the content type. */
  typeId: string
  locale: string
  status: CmsStatus
  title: string
  slug?: string
  /** The field values by API key. */
  data: Record<string, unknown>
  author: CmsPerson
  /** ISO date-time of the last change. */
  updatedAt: string
  createdAt?: string
  publishedAt?: string
  /** ISO date-time of a scheduled publish. */
  scheduledAt?: string
  /** A cover image URL for the grid view. */
  cover?: string
  /** Entries in other locales of the same document: locale → entry id. */
  translations?: Record<string, string>
}

/** A saved version of an entry. */
export interface CmsVersion {
  id: string
  /** ISO date-time. */
  at: string
  author: CmsPerson
  /** E.g. "Published", "Autosave", "Restored v3". */
  label?: string
  status?: CmsStatus
  title: string
  data: Record<string, unknown>
}

/** A crop of an image in fractions (0–1) of its width and height. */
export interface CmsCrop {
  x: number
  y: number
  w: number
  h: number
}

/** A file of the media library. */
export interface CmsMedia {
  id: string
  name: string
  url: string
  kind: "image" | "video" | "audio" | "document"
  /** MIME type, e.g. image/svg+xml. */
  mime?: string
  /** Bytes. */
  size: number
  width?: number
  height?: number
  /** The folder id; undefined is the root. */
  folder?: string
  tags?: string[]
  alt?: string
  caption?: string
  credits?: string
  /** The focal point in fractions (0–1). */
  focal?: { x: number; y: number }
  /** Crops by preset id (e.g. "16:9"). */
  crops?: Record<string, CmsCrop>
  /** Entries that use the file. */
  usedIn?: { id: string; title: string; type?: string }[]
  /** ISO date-time. */
  createdAt: string
}

/** A folder of the media library. */
export interface CmsFolder {
  id: string
  name: string
  parent?: string
}

/** A locale of the site. */
export interface CmsLocale {
  code: string
  name: string
  default?: boolean
  /** Locale codes tried in order when a value is missing. */
  fallback?: string[]
}

/** The tone of a status for StatusBadge-like rendering. */
export const CMS_STATUS_TONE: Record<
  CmsStatus,
  "success" | "warning" | "danger" | "neutral" | "info"
> = {
  draft: "neutral",
  published: "success",
  changed: "warning",
  scheduled: "info",
  archived: "danger",
}

/** The English names of the statuses. */
export const CMS_STATUS_LABELS: Record<CmsStatus, string> = {
  draft: "Draft",
  published: "Published",
  changed: "Changed",
  scheduled: "Scheduled",
  archived: "Archived",
}

/** The English names of the field types. */
export const CMS_FIELD_TYPE_LABELS: Record<CmsFieldType, string> = {
  text: "Text",
  richtext: "Rich text",
  number: "Number",
  boolean: "Boolean",
  date: "Date",
  select: "Select",
  relation: "Relation",
  media: "Media",
  slug: "Slug",
  json: "JSON",
  color: "Colour",
  group: "Group / repeater",
  blocks: "Blocks (dynamic zone)",
}

/** A URL slug of a text: lower case, ASCII, words joined by dashes (ä → ae, ß → ss). */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/** A camelCase API key of a label. */
export function apiKey(label: string): string {
  const words = slugify(label).split("-").filter(Boolean)
  return (
    words
      .map((w, i) => (i === 0 ? w : w[0].toUpperCase() + w.slice(1)))
      .join("") || "field"
  )
}

/** A short random id for client-side items. */
export function cmsId(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`
}

/** The English messages of `validateField`; `{n}` is the limit. */
export interface CmsValidationLabels {
  required: string
  minLength: string
  maxLength: string
  min: string
  max: string
  integer: string
  pattern: string
  minItems: string
  maxItems: string
  unique: string
  json: string
  slug: string
}

export const CMS_VALIDATION_LABELS: CmsValidationLabels = {
  required: "Required",
  minLength: "At least {n} characters",
  maxLength: "At most {n} characters",
  min: "At least {n}",
  max: "At most {n}",
  integer: "A whole number",
  pattern: "Does not match the required format",
  minItems: "At least {n} items",
  maxItems: "At most {n} items",
  unique: "Already used by another entry",
  json: "Not valid JSON",
  slug: "Only lower-case letters, digits and dashes",
}

const isEmpty = (value: unknown) =>
  value === undefined ||
  value === null ||
  value === "" ||
  (Array.isArray(value) && value.length === 0)

/**
 * The first validation error of a value against its field, or null. `taken` lists values other
 * entries use (for `unique`).
 */
export function validateField(
  field: CmsField,
  value: unknown,
  labels: CmsValidationLabels = CMS_VALIDATION_LABELS,
  taken: unknown[] = []
): string | null {
  const n = (text: string, limit: number) => text.replace("{n}", String(limit))
  if (isEmpty(value)) return field.required ? labels.required : null
  if (field.type === "text" || field.type === "slug") {
    const text = String(value)
    if (field.min != null && text.length < field.min)
      return n(labels.minLength, field.min)
    if (field.max != null && text.length > field.max)
      return n(labels.maxLength, field.max)
    if (field.type === "slug" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(text))
      return labels.slug
    if (field.pattern) {
      try {
        if (!new RegExp(field.pattern).test(text)) return labels.pattern
      } catch {
        return null
      }
    }
  }
  if (field.type === "number") {
    const num = Number(value)
    if (field.integer && !Number.isInteger(num)) return labels.integer
    if (field.min != null && num < field.min) return n(labels.min, field.min)
    if (field.max != null && num > field.max) return n(labels.max, field.max)
  }
  if (Array.isArray(value)) {
    if (field.min != null && value.length < field.min)
      return n(labels.minItems, field.min)
    if (field.max != null && value.length > field.max)
      return n(labels.maxItems, field.max)
  }
  if (field.type === "json" && typeof value === "string") {
    try {
      JSON.parse(value)
    } catch {
      return labels.json
    }
  }
  if (field.unique && taken.some((t) => t === value)) return labels.unique
  return null
}

/** A readable size of a byte count. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/** A short date-time of an ISO string in a locale (UTC, so server and client agree). */
export function formatDateTime(
  iso: string | undefined,
  locale = "en-US",
  withTime = true
): string {
  if (!iso) return ""
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "medium",
    ...(withTime ? { timeStyle: "short" } : {}),
    timeZone: "UTC",
  }).format(date)
}

/** A readable text of any field value (for lists and field-by-field diffs). */
export function valueText(value: unknown): string {
  if (value === undefined || value === null || value === "") return "—"
  if (typeof value === "string") return value
  if (typeof value === "number" || typeof value === "boolean")
    return String(value)
  return JSON.stringify(value, null, 2)
}

/** Moves an item of a list from one index to another (immutable). */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list
  const next = list.slice()
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

/** The default value of a new entry's field. */
export function emptyValue(field: CmsField): unknown {
  if (field.defaultValue !== undefined) return field.defaultValue
  switch (field.type) {
    case "boolean":
      return false
    case "group":
      return field.repeatable ? [] : {}
    case "blocks":
      return []
    case "select":
    case "relation":
    case "media":
      return field.multiple ? [] : ""
    default:
      return ""
  }
}

/**
 * Drag-and-drop plus keyboard reordering of a list. Spread `item(index)` on the draggable row and
 * `handle(index)` on its grip button: dragging a row onto another moves it there; on the focused
 * grip, ArrowUp / ArrowDown (and Home / End) move it, and focus follows the moved row through
 * `data-reorder-handle`. `announce` gets a message for an aria-live region.
 */
export function useReorder(
  count: number,
  onMove: (from: number, to: number) => void,
  scope = "list"
) {
  const [dragging, setDragging] = React.useState<number | null>(null)
  const [over, setOver] = React.useState<number | null>(null)
  const move = (from: number, to: number, focus: boolean) => {
    if (to < 0 || to >= count || from === to) return
    onMove(from, to)
    if (focus)
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLElement>(
            `[data-reorder-handle="${CSS.escape(scope)}:${to}"]`
          )
          ?.focus()
      )
  }
  return {
    dragging,
    over,
    item: (index: number) => ({
      onDragOver: (e: React.DragEvent) => {
        if (dragging === null) return
        e.preventDefault()
        e.stopPropagation()
        if (over !== index) setOver(index)
      },
      onDrop: (e: React.DragEvent) => {
        if (dragging === null) return
        e.preventDefault()
        e.stopPropagation()
        move(dragging, index, false)
        setDragging(null)
        setOver(null)
      },
      "data-dragging": dragging === index || undefined,
      "data-over": (over === index && dragging !== index) || undefined,
    }),
    handle: (index: number) => ({
      draggable: true,
      "data-reorder-handle": `${scope}:${index}`,
      onDragStart: (e: React.DragEvent) => {
        e.stopPropagation()
        e.dataTransfer.effectAllowed = "move"
        e.dataTransfer.setData("text/plain", String(index))
        const row = (e.currentTarget as HTMLElement).closest(
          "[data-reorder-row]"
        )
        if (row) e.dataTransfer.setDragImage(row, 16, 16)
        setDragging(index)
      },
      onDragEnd: () => {
        setDragging(null)
        setOver(null)
      },
      onKeyDown: (e: React.KeyboardEvent) => {
        const to =
          e.key === "ArrowUp"
            ? index - 1
            : e.key === "ArrowDown"
              ? index + 1
              : e.key === "Home"
                ? 0
                : e.key === "End"
                  ? count - 1
                  : null
        if (to === null) return
        e.preventDefault()
        e.stopPropagation()
        move(index, to, true)
      },
    }),
  }
}

/** A node of a nested tree (menus, page trees). */
export type TreeItem<T> = T & { id: string; children?: TreeItem<T>[] }

/** A row of a flattened tree. */
export interface FlatTreeRow<T> {
  node: TreeItem<T>
  depth: number
  parentId: string | null
  index: number
  siblings: number
}

/** The visible rows of a tree, depth first; children of `collapsed` ids are skipped. */
export function flattenTree<T>(
  nodes: TreeItem<T>[],
  collapsed: string[] = [],
  depth = 0,
  parentId: string | null = null
): FlatTreeRow<T>[] {
  return nodes.flatMap((node, index) => [
    { node, depth, parentId, index, siblings: nodes.length },
    ...(node.children?.length && !collapsed.includes(node.id)
      ? flattenTree(node.children, collapsed, depth + 1, node.id)
      : []),
  ])
}

/** The node with an id. */
export function findTreeNode<T>(
  nodes: TreeItem<T>[],
  id: string
): TreeItem<T> | undefined {
  for (const n of nodes) {
    if (n.id === id) return n
    const found = n.children ? findTreeNode(n.children, id) : undefined
    if (found) return found
  }
  return undefined
}

/** The tree without a node; returns the removed node too. */
export function removeTreeNode<T>(
  nodes: TreeItem<T>[],
  id: string
): [TreeItem<T>[], TreeItem<T> | undefined] {
  let removed: TreeItem<T> | undefined
  const walk = (list: TreeItem<T>[]): TreeItem<T>[] =>
    list
      .filter((n) => {
        if (n.id === id) {
          removed = n
          return false
        }
        return true
      })
      .map((n) => (n.children ? { ...n, children: walk(n.children) } : n))
  return [walk(nodes), removed]
}

/** The tree with `node` inserted under `parentId` (null: the root) at `index`. */
export function insertTreeNode<T>(
  nodes: TreeItem<T>[],
  node: TreeItem<T>,
  parentId: string | null,
  index: number
): TreeItem<T>[] {
  if (parentId === null) {
    const next = nodes.slice()
    next.splice(Math.max(0, Math.min(index, next.length)), 0, node)
    return next
  }
  return nodes.map((n) => {
    if (n.id === parentId) {
      const children = (n.children ?? []).slice()
      children.splice(Math.max(0, Math.min(index, children.length)), 0, node)
      return { ...n, children }
    }
    return n.children
      ? { ...n, children: insertTreeNode(n.children, node, parentId, index) }
      : n
  })
}

/** Whether `id` is `ancestorId` or lies below it. */
export function isInSubtree<T>(
  nodes: TreeItem<T>[],
  ancestorId: string,
  id: string
): boolean {
  const ancestor = findTreeNode(nodes, ancestorId)
  return !!ancestor && !!findTreeNode([ancestor], id)
}

/** Where a dragged node lands relative to a target row. */
export type TreeDrop = "before" | "after" | "inside"

/** Moves a node before, after or into another node (a no-op into its own subtree). */
export function moveTreeNode<T>(
  nodes: TreeItem<T>[],
  id: string,
  targetId: string,
  position: TreeDrop
): TreeItem<T>[] {
  if (id === targetId || isInSubtree(nodes, id, targetId)) return nodes
  const [without, node] = removeTreeNode(nodes, id)
  if (!node) return nodes
  if (position === "inside") {
    const target = findTreeNode(without, targetId)
    return insertTreeNode(
      without,
      node,
      targetId,
      target?.children?.length ?? 0
    )
  }
  const row = flattenTree(without).find((r) => r.node.id === targetId)
  if (!row) return nodes
  return insertTreeNode(
    without,
    node,
    row.parentId,
    row.index + (position === "after" ? 1 : 0)
  )
}

/**
 * The keyboard moves of a tree row: ArrowUp / ArrowDown swap it with its siblings, ArrowRight
 * nests it into the previous sibling, ArrowLeft moves it out after its parent. Returns null for
 * other keys or impossible moves.
 */
export function keyboardTreeMove<T>(
  nodes: TreeItem<T>[],
  id: string,
  key: string,
  maxDepth = Infinity
): TreeItem<T>[] | null {
  const rows = flattenTree(nodes)
  const row = rows.find((r) => r.node.id === id)
  if (!row) return null
  const siblings = row.parentId
    ? (findTreeNode(nodes, row.parentId)?.children ?? [])
    : nodes
  if (key === "ArrowUp" && row.index > 0)
    return moveTreeNode(nodes, id, siblings[row.index - 1].id, "before")
  if (key === "ArrowDown" && row.index < siblings.length - 1)
    return moveTreeNode(nodes, id, siblings[row.index + 1].id, "after")
  if (key === "ArrowRight" && row.index > 0 && row.depth + 1 <= maxDepth)
    return moveTreeNode(nodes, id, siblings[row.index - 1].id, "inside")
  if (key === "ArrowLeft" && row.parentId)
    return moveTreeNode(nodes, id, row.parentId, "after")
  return null
}

/** Updates one node of a tree. */
export function updateTreeNode<T>(
  nodes: TreeItem<T>[],
  id: string,
  update: (node: TreeItem<T>) => TreeItem<T>
): TreeItem<T>[] {
  return nodes.map((n) =>
    n.id === id
      ? update(n)
      : n.children
        ? { ...n, children: updateTreeNode(n.children, id, update) }
        : n
  )
}
