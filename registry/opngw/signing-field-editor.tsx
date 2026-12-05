"use client"

import {
  AlignCenterHorizontalIcon,
  AlignCenterVerticalIcon,
  AlignEndHorizontalIcon,
  AlignEndVerticalIcon,
  AlignStartHorizontalIcon,
  AlignStartVerticalIcon,
  CopyIcon,
  MinusIcon,
  PlusIcon,
  Redo2Icon,
  ScanTextIcon,
  Trash2Icon,
  Undo2Icon,
} from "lucide-react"
import * as React from "react"

import type {
  SigningField,
  SigningFieldType,
  SigningPageSize,
  SigningRecipient,
  SigningTemplate,
  SigningValidation,
} from "@/components/opngw/signed-pdf"
import { SIGNING_FIELD_TYPES } from "@/components/opngw/signed-pdf"
import {
  fieldBox,
  fieldFont,
  findTextTags,
  SIGNING_FIELD_ICONS,
  SigningPages,
  useSigningDocument,
  type SigningDocumentLabels,
} from "@/components/opngw/signing-document"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The texts of the field editor; `{name}`, `{page}`, `{count}` and `{type}` are filled in. */
export interface SigningFieldEditorLabels {
  palette: string
  paletteHint: string
  placingFor: string
  types: Record<SigningFieldType, string>
  toolbar: string
  undo: string
  redo: string
  zoomIn: string
  zoomOut: string
  duplicate: string
  remove: string
  alignLeft: string
  alignCenter: string
  alignRight: string
  alignTop: string
  alignMiddle: string
  alignBottom: string
  detect: string
  detected: string
  noTags: string
  field: string
  resize: string
  properties: string
  nothingSelected: string
  selectedCount: string
  recipient: string
  label: string
  required: string
  readOnly: string
  defaultValue: string
  options: string
  optionsHint: string
  validation: string
  validations: Record<SigningValidation, string>
  pattern: string
  fontSize: string
  position: string
  x: string
  y: string
  width: string
  height: string
  page: string
  shortcuts: string
  fieldCount: string
  document?: Partial<SigningDocumentLabels>
}

export const SIGNING_FIELD_EDITOR_LABELS: SigningFieldEditorLabels = {
  palette: "Fields",
  paletteHint:
    "Drag a field onto a page, or press it to add it to the page in view.",
  placingFor: "Fields for",
  types: {
    signature: "Signature",
    initials: "Initials",
    date: "Date signed",
    name: "Name",
    email: "E-mail",
    text: "Text",
    checkbox: "Checkbox",
    radio: "Radio group",
    dropdown: "Dropdown",
    attachment: "Attachment",
    stamp: "Company seal",
  },
  toolbar: "Editor tools",
  undo: "Undo",
  redo: "Redo",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  duplicate: "Duplicate",
  remove: "Delete",
  alignLeft: "Align left edges",
  alignCenter: "Align centres horizontally",
  alignRight: "Align right edges",
  alignTop: "Align top edges",
  alignMiddle: "Align centres vertically",
  alignBottom: "Align bottom edges",
  detect: "Detect text tags",
  detected: "{count} fields placed from text tags.",
  noTags: "No {{type:n}} text tags found.",
  field: "{type} for {name}, page {page}",
  resize: "Resize",
  properties: "Field properties",
  nothingSelected:
    "Select a field to edit it. Arrow keys move it, Shift moves further, Alt resizes.",
  selectedCount: "{count} fields selected",
  recipient: "Recipient",
  label: "Label",
  required: "Required",
  readOnly: "Read-only",
  defaultValue: "Default value",
  options: "Options",
  optionsHint: "One per line.",
  validation: "Validation",
  validations: {
    none: "None",
    email: "E-mail address",
    number: "Number",
    regex: "Pattern",
  },
  pattern: "Regular expression",
  fontSize: "Font size (pt)",
  position: "Position (pt)",
  x: "X",
  y: "Y",
  width: "Width",
  height: "Height",
  page: "Page",
  shortcuts:
    "Delete removes, ⌘D duplicates, ⌘Z undoes, ⇧⌘Z redoes, Esc clears the selection.",
  fieldCount: "{count} fields",
}

/** Default size of a new field, in PDF points. */
export const SIGNING_FIELD_SIZES: Record<SigningFieldType, SigningPageSize> = {
  signature: { width: 160, height: 40 },
  initials: { width: 60, height: 26 },
  date: { width: 110, height: 18 },
  name: { width: 160, height: 18 },
  email: { width: 180, height: 18 },
  text: { width: 160, height: 18 },
  checkbox: { width: 14, height: 14 },
  radio: { width: 150, height: 48 },
  dropdown: { width: 140, height: 20 },
  attachment: { width: 150, height: 22 },
  stamp: { width: 100, height: 80 },
}

/** Recipients that fill fields. */
export function canFill(recipient: SigningRecipient) {
  return recipient.role === "signer" || recipient.role === "approver"
}

const MIN = 8
const newId = () => `f-${Math.random().toString(36).slice(2, 10)}`

/** A new field of `type` for `recipientId`, centred on `at` (PDF points) and kept on the page. */
export function createField(
  type: SigningFieldType,
  recipientId: string,
  page: number,
  at: { x: number; y: number },
  size: SigningPageSize
): SigningField {
  const { width, height } = SIGNING_FIELD_SIZES[type]
  return {
    id: newId(),
    type,
    recipientId,
    page,
    x: clamp(at.x - width / 2, 0, size.width - width),
    y: clamp(at.y - height / 2, 0, size.height - height),
    width,
    height,
    required: type !== "stamp" && type !== "attachment" && type !== "checkbox",
    ...(type === "radio" || type === "dropdown"
      ? { options: ["Option 1", "Option 2", "Option 3"] }
      : {}),
    ...(type === "date" ? { readOnly: true } : {}),
  }
}

function clamp(n: number, min: number, max: number) {
  return Math.min(Math.max(n, min), Math.max(min, max))
}

interface History {
  past: SigningField[][]
  present: SigningField[]
  future: SigningField[][]
}

type Drag = {
  kind: "move" | "resize"
  ids: string[]
  pointer: number
  startX: number
  startY: number
  /** CSS pixels per point of the page under the pointer. */
  scale: number
  dx: number
  dy: number
} | null

/** Where a palette drag is, for the ghost that follows the pointer. */
interface PaletteDrag {
  type: SigningFieldType
  x: number
  y: number
  moved: boolean
}

/**
 * The "prepare" step of e-signature tools like DocuSign, Adobe Sign and DocuSeal: the PDF's pages
 * (pdf.js) with a palette of fields — signature, initials, date signed, name, e-mail, text,
 * checkbox, radio group, dropdown, attachment and company seal — to drag onto them.
 *
 * - Each field belongs to a recipient and takes their colour.
 * - Move and resize with the pointer; arrows nudge (Shift ×10, Alt resizes); duplicate, align,
 *   delete; required, read-only, label, validation, options and default value in the panel.
 * - Undo and redo for every change.
 * - `{{signature:1}}`-style text tags in the PDF can place fields automatically.
 *
 * Fields are stored in PDF points from the top-left of the page (see `signed-pdf`), so the zoom
 * never changes them. `onChange` receives the JSON template after every change.
 */
export function SigningFieldEditor({
  src,
  workerSrc,
  recipients,
  defaultFields = [],
  onChange,
  detectTags = true,
  defaultZoom = 1,
  labels: custom,
  className,
}: {
  /** URL of the PDF (an object URL for uploaded files). */
  src: string
  workerSrc?: string
  recipients: SigningRecipient[]
  /** Fields to start with, e.g. from a saved template. */
  defaultFields?: SigningField[]
  onChange?: (template: SigningTemplate) => void
  /** Offer "Detect text tags". */
  detectTags?: boolean
  defaultZoom?: number
  labels?: Partial<SigningFieldEditorLabels>
  className?: string
}) {
  const labels = { ...SIGNING_FIELD_EDITOR_LABELS, ...custom }
  const uid = React.useId()
  const doc = useSigningDocument(src, workerSrc)
  const pages = doc.status === "ready" ? doc.pages : []
  const fillers = recipients.filter(canFill)
  const [history, setHistory] = React.useState<History>({
    past: [],
    present: defaultFields,
    future: [],
  })
  const historyRef = React.useRef(history)
  const fields = history.present
  const [selected, setSelected] = React.useState<string[]>([])
  const [active, setActive] = React.useState<string>(fillers[0]?.id ?? "")
  const activeRecipient =
    fillers.find((r) => r.id === active) ?? fillers[0] ?? recipients[0]
  const [zoom, setZoom] = React.useState(defaultZoom)
  const [drag, setDragState] = React.useState<Drag>(null)
  const dragRef = React.useRef<Drag>(null)
  const setDrag = (next: Drag) => {
    dragRef.current = next
    setDragState(next)
  }
  /** Set when a palette press became a drag, so the click that follows adds nothing. */
  const dropped = React.useRef(false)
  const [ghost, setGhost] = React.useState<PaletteDrag | null>(null)
  const [status, setStatus] = React.useState("")
  const viewport = React.useRef<HTMLDivElement>(null)
  const fieldRefs = React.useRef(new Map<string, HTMLElement>())

  const template = (list: SigningField[]): SigningTemplate => ({
    version: 1,
    pages,
    fields: list,
  })
  const apply = (next: SigningField[]) => {
    const h = historyRef.current
    const updated = {
      past: [...h.past, h.present].slice(-100),
      present: next,
      future: [],
    }
    historyRef.current = updated
    setHistory(updated)
    onChange?.(template(next))
  }
  const undo = () => {
    const h = historyRef.current
    const previous = h.past[h.past.length - 1]
    if (!previous) return
    const updated = {
      past: h.past.slice(0, -1),
      present: previous,
      future: [h.present, ...h.future],
    }
    historyRef.current = updated
    setHistory(updated)
    setSelected((ids) => ids.filter((id) => previous.some((f) => f.id === id)))
    onChange?.(template(previous))
  }
  const redo = () => {
    const h = historyRef.current
    const next = h.future[0]
    if (!next) return
    const updated = {
      past: [...h.past, h.present],
      present: next,
      future: h.future.slice(1),
    }
    historyRef.current = updated
    setHistory(updated)
    onChange?.(template(next))
  }
  const patch = (
    ids: string[],
    change: (field: SigningField) => Partial<SigningField>
  ) =>
    apply(
      historyRef.current.present.map((f) =>
        ids.includes(f.id) ? { ...f, ...change(f) } : f
      )
    )
  const keepOnPage = (f: SigningField): SigningField => {
    const size = pages[f.page - 1]
    if (!size) return f
    const width = clamp(f.width, MIN, size.width)
    const height = clamp(f.height, MIN, size.height)
    return {
      ...f,
      width,
      height,
      x: clamp(f.x, 0, size.width - width),
      y: clamp(f.y, 0, size.height - height),
    }
  }

  const add = (field: SigningField) => {
    apply([...historyRef.current.present, field])
    setSelected([field.id])
    requestAnimationFrame(() => fieldRefs.current.get(field.id)?.focus())
  }
  const remove = (ids = selected) => {
    if (!ids.length) return
    apply(historyRef.current.present.filter((f) => !ids.includes(f.id)))
    setSelected([])
  }
  const duplicate = (ids = selected) => {
    const copies = historyRef.current.present
      .filter((f) => ids.includes(f.id))
      .map((f) => keepOnPage({ ...f, id: newId(), x: f.x + 12, y: f.y + 12 }))
    if (!copies.length) return
    apply([...historyRef.current.present, ...copies])
    setSelected(copies.map((f) => f.id))
  }
  const align = (
    edge: "left" | "center" | "right" | "top" | "middle" | "bottom"
  ) => {
    const chosen = fields.filter((f) => selected.includes(f.id))
    if (chosen.length < 2) return
    const page = chosen[0].page
    const same = chosen.filter((f) => f.page === page)
    const left = Math.min(...same.map((f) => f.x))
    const right = Math.max(...same.map((f) => f.x + f.width))
    const top = Math.min(...same.map((f) => f.y))
    const bottom = Math.max(...same.map((f) => f.y + f.height))
    patch(
      same.map((f) => f.id),
      (f) =>
        ({
          left: { x: left },
          center: { x: (left + right) / 2 - f.width / 2 },
          right: { x: right - f.width },
          top: { y: top },
          middle: { y: (top + bottom) / 2 - f.height / 2 },
          bottom: { y: bottom - f.height },
        })[edge]
    )
  }

  /** The page whose area covers most of the viewport, for adding by click or keyboard. */
  const pageInView = (): number => {
    const box = viewport.current?.getBoundingClientRect()
    if (!box) return 1
    let best = 1
    let bestArea = -1
    viewport.current
      ?.querySelectorAll<HTMLElement>("[data-signing-page]")
      .forEach((el) => {
        const r = el.getBoundingClientRect()
        const area =
          Math.max(
            0,
            Math.min(r.bottom, box.bottom) - Math.max(r.top, box.top)
          ) *
          Math.max(0, Math.min(r.right, box.right) - Math.max(r.left, box.left))
        if (area > bestArea) {
          bestArea = area
          best = Number(el.dataset.signingPage)
        }
      })
    return best
  }

  /** The page under a client point and the point in PDF points on it. */
  const pageAt = (clientX: number, clientY: number) => {
    for (const el of document.elementsFromPoint(clientX, clientY)) {
      const page = (el as HTMLElement).dataset?.signingPage
      if (!page || !viewport.current?.contains(el)) continue
      const number = Number(page)
      const size = pages[number - 1]
      if (!size) continue
      const rect = el.getBoundingClientRect()
      const scale = rect.width / size.width
      return {
        page: number,
        size,
        x: (clientX - rect.left) / scale,
        y: (clientY - rect.top) / scale,
      }
    }
    return null
  }

  const addToView = (type: SigningFieldType) => {
    if (!activeRecipient) return
    const page = pageInView()
    const size = pages[page - 1]
    if (!size) return
    const offset = (fields.filter((f) => f.page === page).length % 6) * 14
    add(
      createField(
        type,
        activeRecipient.id,
        page,
        {
          x: size.width / 2 + offset,
          y: size.height / 2 + offset,
        },
        size
      )
    )
  }

  const detect = async () => {
    if (doc.status !== "ready") return
    const tags = await findTextTags(
      doc.pdf,
      (type) => SIGNING_FIELD_SIZES[type].height
    )
    const placed = tags.flatMap((tag) => {
      const recipient = fillers[tag.recipient - 1]
      const size = pages[tag.page - 1]
      if (!recipient || !size) return []
      const field = createField(
        tag.type,
        recipient.id,
        tag.page,
        { x: 0, y: 0 },
        size
      )
      return [keepOnPage({ ...field, x: tag.x, y: tag.y })]
    })
    setStatus(
      placed.length
        ? labels.detected.replace("{count}", String(placed.length))
        : labels.noTags
    )
    if (placed.length) apply([...historyRef.current.present, ...placed])
  }

  /** A field with the live drag offset applied, for rendering. */
  const preview = (f: SigningField, d: Drag = drag): SigningField => {
    if (!d || !d.ids.includes(f.id)) return f
    const drag = d
    const dx = drag.dx / drag.scale
    const dy = drag.dy / drag.scale
    return keepOnPage(
      drag.kind === "move"
        ? { ...f, x: f.x + dx, y: f.y + dy }
        : { ...f, width: f.width + dx, height: f.height + dy }
    )
  }

  const startDrag = (
    event: React.PointerEvent<HTMLElement>,
    field: SigningField,
    kind: "move" | "resize"
  ) => {
    if (event.button !== 0) return
    event.stopPropagation()
    let ids = selected
    if (event.shiftKey || event.metaKey || event.ctrlKey) {
      ids = selected.includes(field.id)
        ? selected.filter((id) => id !== field.id)
        : [...selected, field.id]
      setSelected(ids)
      return
    }
    if (!selected.includes(field.id) || kind === "resize") ids = [field.id]
    setSelected(ids)
    const page = event.currentTarget.closest<HTMLElement>("[data-signing-page]")
    const size = pages[field.page - 1]
    if (!page || !size) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({
      kind,
      ids,
      pointer: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      scale: page.getBoundingClientRect().width / size.width,
      dx: 0,
      dy: 0,
    })
  }
  const moveDrag = (event: React.PointerEvent<HTMLElement>) => {
    const current = dragRef.current
    if (!current || current.pointer !== event.pointerId) return
    setDrag({
      ...current,
      dx: event.clientX - current.startX,
      dy: event.clientY - current.startY,
    })
  }
  const endDrag = (event: React.PointerEvent<HTMLElement>) => {
    const current = dragRef.current
    if (!current || current.pointer !== event.pointerId) return
    setDrag(null)
    if (Math.abs(current.dx) < 1 && Math.abs(current.dy) < 1) return
    apply(historyRef.current.present.map((f) => preview(f, current)))
  }

  const onFieldKey = (
    event: React.KeyboardEvent<HTMLElement>,
    field: SigningField
  ) => {
    const ids = selected.includes(field.id) ? selected : [field.id]
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }
    const arrow = arrows[event.key]
    if (arrow) {
      event.preventDefault()
      const step = event.shiftKey ? 10 : 1
      const [dx, dy] = [arrow[0] * step, arrow[1] * step]
      apply(
        historyRef.current.present.map((f) =>
          ids.includes(f.id)
            ? keepOnPage(
                event.altKey
                  ? { ...f, width: f.width + dx, height: f.height + dy }
                  : { ...f, x: f.x + dx, y: f.y + dy }
              )
            : f
        )
      )
      setSelected(ids)
      return
    }
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault()
      remove(ids)
    } else if (
      (event.metaKey || event.ctrlKey) &&
      event.key.toLowerCase() === "d"
    ) {
      event.preventDefault()
      duplicate(ids)
    } else if (event.key === "Escape") {
      setSelected([])
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      setSelected(
        event.shiftKey ? [...new Set([...selected, field.id])] : [field.id]
      )
    }
  }

  const onRootKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    if (target.closest("input, textarea, select, [contenteditable=true]"))
      return
    if (!(event.metaKey || event.ctrlKey)) return
    const key = event.key.toLowerCase()
    if (key === "z") {
      event.preventDefault()
      if (event.shiftKey) redo()
      else undo()
    } else if (key === "y") {
      event.preventDefault()
      redo()
    }
  }

  const recipientOf = (f: SigningField) =>
    recipients.find((r) => r.id === f.recipientId) ?? activeRecipient
  const chosen = fields.filter((f) => selected.includes(f.id))
  const one = chosen.length === 1 ? chosen[0] : null

  return (
    // A size container: the three columns follow the editor's width, not the viewport's.
    <div
      data-slot="signing-field-editor"
      onKeyDown={onRootKey}
      className={cn(
        "@container overflow-hidden rounded-xl border bg-background",
        className
      )}
    >
      <div className="grid size-full min-h-0 grid-rows-[auto_minmax(24rem,1fr)_auto] overflow-auto @4xl:grid-cols-[13rem_minmax(0,1fr)_17rem] @4xl:grid-rows-1 @4xl:overflow-hidden">
        {/* Palette */}
        <aside
          aria-labelledby={`${uid}-palette`}
          className="flex min-h-0 flex-col gap-3 overflow-auto border-b p-3 @4xl:border-r @4xl:border-b-0"
        >
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor={`${uid}-recipient`}
              className="text-xs text-muted-foreground"
            >
              {labels.placingFor}
            </Label>
            <div className="relative">
              <span
                aria-hidden
                className="absolute top-1/2 left-2.5 size-2.5 -translate-y-1/2 rounded-full"
                style={{ background: activeRecipient?.color }}
              />
              <NativeSelect
                id={`${uid}-recipient`}
                value={activeRecipient?.id ?? ""}
                onChange={(event) => setActive(event.target.value)}
                className="w-full pl-7"
              >
                {fillers.map((r) => (
                  <NativeSelectOption key={r.id} value={r.id}>
                    {r.name || r.email}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          </div>
          <h3
            id={`${uid}-palette`}
            className="text-xs font-medium text-muted-foreground"
          >
            {labels.palette}
          </h3>
          <ul className="grid grid-cols-2 gap-1.5 @lg:grid-cols-3 @4xl:grid-cols-1">
            {SIGNING_FIELD_TYPES.map((type) => {
              const Icon = SIGNING_FIELD_ICONS[type]
              return (
                <li key={type}>
                  <button
                    type="button"
                    disabled={!activeRecipient || !pages.length}
                    onPointerDown={(event) => {
                      dropped.current = false
                      if (event.button !== 0 || !activeRecipient) return
                      event.currentTarget.setPointerCapture(event.pointerId)
                      setGhost({
                        type,
                        x: event.clientX,
                        y: event.clientY,
                        moved: false,
                      })
                    }}
                    onPointerMove={(event) => {
                      if (!ghost || ghost.type !== type) return
                      const moved =
                        ghost.moved ||
                        Math.hypot(
                          event.clientX - ghost.x,
                          event.clientY - ghost.y
                        ) > 4
                      setGhost({
                        type,
                        x: event.clientX,
                        y: event.clientY,
                        moved,
                      })
                    }}
                    onPointerUp={(event) => {
                      const current = ghost
                      setGhost(null)
                      if (!current?.moved || !activeRecipient) return
                      dropped.current = true
                      const target = pageAt(event.clientX, event.clientY)
                      if (!target) return
                      add(
                        createField(
                          type,
                          activeRecipient.id,
                          target.page,
                          target,
                          target.size
                        )
                      )
                    }}
                    onPointerCancel={() => setGhost(null)}
                    onClick={() => {
                      // A drag ends in pointerup; a press without movement (or Enter) adds here.
                      if (dropped.current) dropped.current = false
                      else addToView(type)
                    }}
                    className="flex w-full touch-none items-center gap-2 rounded-md border bg-card px-2 py-1.5 text-left text-sm outline-none select-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
                    style={{
                      borderLeft: `3px solid ${activeRecipient?.color}`,
                    }}
                  >
                    <Icon
                      aria-hidden
                      className="size-4 shrink-0 text-muted-foreground"
                    />
                    <span className="truncate">{labels.types[type]}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="text-xs text-muted-foreground">{labels.paletteHint}</p>
        </aside>

        {/* Pages */}
        <div className="flex min-h-0 min-w-0 flex-col">
          <div
            role="toolbar"
            aria-label={labels.toolbar}
            className="flex flex-wrap items-center gap-0.5 border-b px-2 py-1.5"
          >
            <ToolButton
              label={labels.undo}
              onClick={undo}
              disabled={!history.past.length}
            >
              <Undo2Icon />
            </ToolButton>
            <ToolButton
              label={labels.redo}
              onClick={redo}
              disabled={!history.future.length}
            >
              <Redo2Icon />
            </ToolButton>
            <Divider />
            <ToolButton
              label={labels.duplicate}
              onClick={() => duplicate()}
              disabled={!chosen.length}
            >
              <CopyIcon />
            </ToolButton>
            <ToolButton
              label={labels.remove}
              onClick={() => remove()}
              disabled={!chosen.length}
            >
              <Trash2Icon />
            </ToolButton>
            <Divider />
            {(
              [
                ["left", labels.alignLeft, AlignStartVerticalIcon],
                ["center", labels.alignCenter, AlignCenterVerticalIcon],
                ["right", labels.alignRight, AlignEndVerticalIcon],
                ["top", labels.alignTop, AlignStartHorizontalIcon],
                ["middle", labels.alignMiddle, AlignCenterHorizontalIcon],
                ["bottom", labels.alignBottom, AlignEndHorizontalIcon],
              ] as const
            ).map(([edge, label, Icon]) => (
              <ToolButton
                key={edge}
                label={label}
                onClick={() => align(edge)}
                disabled={chosen.length < 2}
              >
                <Icon />
              </ToolButton>
            ))}
            <Divider />
            <ToolButton
              label={labels.zoomOut}
              onClick={() =>
                setZoom((z) =>
                  Math.max(0.5, Math.round((z - 0.25) * 100) / 100)
                )
              }
            >
              <MinusIcon />
            </ToolButton>
            <span className="w-11 text-center text-xs text-muted-foreground tabular-nums">
              {Math.round(zoom * 100)} %
            </span>
            <ToolButton
              label={labels.zoomIn}
              onClick={() =>
                setZoom((z) =>
                  Math.min(2.5, Math.round((z + 0.25) * 100) / 100)
                )
              }
            >
              <PlusIcon />
            </ToolButton>
            {detectTags && (
              <>
                <Divider />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={detect}
                  disabled={doc.status !== "ready" || !fillers.length}
                >
                  <ScanTextIcon aria-hidden /> {labels.detect}
                </Button>
              </>
            )}
            <span className="ml-auto pr-1 text-xs text-muted-foreground tabular-nums">
              {labels.fieldCount.replace("{count}", String(fields.length))}
            </span>
          </div>
          <div
            ref={viewport}
            className="min-h-0 flex-1 overflow-auto bg-muted/40 p-4"
            onPointerDown={(event) => {
              if (event.target === event.currentTarget) setSelected([])
            }}
          >
            <SigningPages
              src={src}
              workerSrc={workerSrc}
              zoom={zoom}
              labels={labels.document}
              pageProps={() => ({
                onPointerDown: (event) => {
                  if (event.target === event.currentTarget) setSelected([])
                },
              })}
              renderPage={(page, size) =>
                fields
                  .filter((f) => f.page === page)
                  .map((raw) => {
                    const f = preview(raw)
                    const recipient = recipientOf(f)
                    const isSelected = selected.includes(f.id)
                    const Icon = SIGNING_FIELD_ICONS[f.type]
                    return (
                      <div
                        key={f.id}
                        ref={(el) => {
                          if (el) fieldRefs.current.set(f.id, el)
                          else fieldRefs.current.delete(f.id)
                        }}
                        role="button"
                        tabIndex={0}
                        aria-pressed={isSelected}
                        aria-label={labels.field
                          .replace("{type}", f.label || labels.types[f.type])
                          .replace(
                            "{name}",
                            recipient?.name || recipient?.email || ""
                          )
                          .replace("{page}", String(page))}
                        onPointerDown={(event) => startDrag(event, f, "move")}
                        onPointerMove={moveDrag}
                        onPointerUp={endDrag}
                        onPointerCancel={() => setDrag(null)}
                        onKeyDown={(event) => onFieldKey(event, f)}
                        onFocus={(event) => {
                          // Keyboard focus selects; pointer presses select in startDrag.
                          const keyboard =
                            event.currentTarget.matches(":focus-visible")
                          if (keyboard && !selected.includes(f.id))
                            setSelected([f.id])
                        }}
                        style={{
                          ...fieldBox(f, size),
                          ["--field" as string]: recipient?.color ?? "#2563eb",
                          fontSize: fieldFont(f, size),
                        }}
                        className={cn(
                          "absolute flex cursor-move touch-none items-center gap-[0.3em] overflow-hidden rounded-[2px] border border-[var(--field)] bg-[color-mix(in_oklab,var(--field)_14%,white)] px-[0.3em] text-[var(--field)] outline-none select-none",
                          f.type === "checkbox" && "justify-center px-0",
                          isSelected &&
                            "z-10 ring-2 ring-[var(--field)] ring-offset-1 ring-offset-white",
                          "focus-visible:ring-2 focus-visible:ring-[var(--field)]"
                        )}
                      >
                        <Icon aria-hidden className="size-[1.1em] shrink-0" />
                        {f.type !== "checkbox" && (
                          <span className="truncate leading-none font-medium">
                            {f.label || labels.types[f.type]}
                            {f.required && <span aria-hidden> *</span>}
                          </span>
                        )}
                        {isSelected && chosen.length === 1 && (
                          <span
                            role="presentation"
                            title={labels.resize}
                            onPointerDown={(event) =>
                              startDrag(event, raw, "resize")
                            }
                            className="absolute right-0 bottom-0 size-2.5 cursor-nwse-resize bg-[var(--field)]"
                          />
                        )}
                      </div>
                    )
                  })
              }
            />
          </div>
          <span role="status" aria-live="polite" className="sr-only">
            {status}
          </span>
          {status && (
            <p className="border-t px-3 py-1.5 text-xs text-muted-foreground">
              {status}
            </p>
          )}
        </div>

        {/* Properties */}
        <aside
          aria-labelledby={`${uid}-properties`}
          className="flex min-h-0 flex-col gap-3 overflow-auto border-t p-3 @4xl:border-t-0 @4xl:border-l"
        >
          <h3
            id={`${uid}-properties`}
            className="text-xs font-medium text-muted-foreground"
          >
            {labels.properties}
          </h3>
          {!chosen.length && (
            <p className="text-sm text-muted-foreground">
              {labels.nothingSelected}
            </p>
          )}
          {chosen.length > 1 && (
            <p className="text-sm">
              {labels.selectedCount.replace("{count}", String(chosen.length))}
            </p>
          )}
          {chosen.length > 0 && (
            <>
              <Prop id={`${uid}-p-recipient`} label={labels.recipient}>
                <NativeSelect
                  id={`${uid}-p-recipient`}
                  className="w-full"
                  value={
                    chosen.every((f) => f.recipientId === chosen[0].recipientId)
                      ? chosen[0].recipientId
                      : ""
                  }
                  onChange={(event) =>
                    patch(selected, () => ({ recipientId: event.target.value }))
                  }
                >
                  {fillers.map((r) => (
                    <NativeSelectOption key={r.id} value={r.id}>
                      {r.name || r.email}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </Prop>
              <Toggle
                id={`${uid}-p-required`}
                label={labels.required}
                checked={chosen.every((f) => f.required)}
                onChange={(required) => patch(selected, () => ({ required }))}
              />
              <Toggle
                id={`${uid}-p-readonly`}
                label={labels.readOnly}
                checked={chosen.every((f) => f.readOnly)}
                onChange={(readOnly) => patch(selected, () => ({ readOnly }))}
              />
            </>
          )}
          {one && (
            <FieldProperties
              key={one.id}
              uid={uid}
              field={one}
              pageCount={pages.length}
              labels={labels}
              onPatch={(change) =>
                apply(
                  historyRef.current.present.map((f) =>
                    f.id === one.id ? keepOnPage({ ...f, ...change }) : f
                  )
                )
              }
            />
          )}
          <p className="mt-auto text-xs text-muted-foreground">
            {labels.shortcuts}
          </p>
        </aside>
      </div>

      {ghost?.moved && (
        <div
          aria-hidden
          className="pointer-events-none fixed z-50 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-md border bg-card px-2 py-1 text-sm shadow-lg"
          style={{
            left: ghost.x,
            top: ghost.y,
            borderColor: activeRecipient?.color,
            color: activeRecipient?.color,
          }}
        >
          {React.createElement(SIGNING_FIELD_ICONS[ghost.type], {
            className: "size-4",
          })}
          {labels.types[ghost.type]}
        </div>
      )}
    </div>
  )
}

function ToolButton({
  label,
  children,
  ...props
}: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      {...props}
    >
      {children}
    </Button>
  )
}

function Divider() {
  return <span aria-hidden className="mx-1 h-5 w-px bg-border" />
}

function Prop({
  id,
  label,
  children,
}: {
  id: string
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-xs">
        {label}
      </Label>
      {children}
    </div>
  )
}

function Toggle({
  id,
  label,
  checked,
  onChange,
}: {
  id: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <Label htmlFor={id} className="text-sm font-normal">
        {label}
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

/**
 * Properties of one field. Text inputs commit on blur (and Enter) so one edit is one undo step.
 */
function FieldProperties({
  uid,
  field,
  pageCount,
  labels,
  onPatch,
}: {
  uid: string
  field: SigningField
  pageCount: number
  labels: SigningFieldEditorLabels
  onPatch: (change: Partial<SigningField>) => void
}) {
  const text = (key: "label" | "defaultValue" | "pattern", label: string) => (
    <Prop id={`${uid}-p-${key}`} label={label}>
      <Input
        id={`${uid}-p-${key}`}
        defaultValue={field[key] ?? ""}
        key={`${key}-${field[key] ?? ""}`}
        onBlur={(event) => {
          const value = event.target.value
          if (value !== (field[key] ?? ""))
            onPatch({ [key]: value || undefined })
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur()
        }}
      />
    </Prop>
  )
  const number = (
    key: "x" | "y" | "width" | "height" | "fontSize",
    label: string
  ) => (
    <div className="flex flex-col gap-1">
      <Label
        htmlFor={`${uid}-p-${key}`}
        className="text-xs text-muted-foreground"
      >
        {label}
      </Label>
      <Input
        id={`${uid}-p-${key}`}
        type="number"
        step={1}
        key={`${key}-${field[key] ?? ""}`}
        defaultValue={
          field[key] != null ? Math.round(field[key] * 10) / 10 : ""
        }
        onBlur={(event) => {
          const value = event.target.valueAsNumber
          if (key === "fontSize" && Number.isNaN(value))
            onPatch({ fontSize: undefined })
          else if (!Number.isNaN(value) && value !== field[key])
            onPatch({ [key]: value })
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur()
        }}
        className="h-7 px-2 text-xs"
      />
    </div>
  )
  const choices = field.type === "radio" || field.type === "dropdown"
  const textual = field.type === "text"
  return (
    <>
      <p className="text-sm font-medium">{labels.types[field.type]}</p>
      {text("label", labels.label)}
      {choices && (
        <Prop id={`${uid}-p-options`} label={labels.options}>
          <Textarea
            id={`${uid}-p-options`}
            rows={4}
            key={(field.options ?? []).join("\n")}
            defaultValue={(field.options ?? []).join("\n")}
            aria-describedby={`${uid}-p-options-hint`}
            onBlur={(event) => {
              const options = event.target.value
                .split("\n")
                .map((o) => o.trim())
                .filter(Boolean)
              if (options.join("\n") !== (field.options ?? []).join("\n")) {
                onPatch({ options })
              }
            }}
          />
          <span
            id={`${uid}-p-options-hint`}
            className="text-xs text-muted-foreground"
          >
            {labels.optionsHint}
          </span>
        </Prop>
      )}
      {field.type === "checkbox" ? (
        <Toggle
          id={`${uid}-p-default`}
          label={labels.defaultValue}
          checked={field.defaultValue === "true"}
          onChange={(checked) =>
            onPatch({ defaultValue: checked ? "true" : undefined })
          }
        />
      ) : choices ? (
        <Prop id={`${uid}-p-default`} label={labels.defaultValue}>
          <NativeSelect
            id={`${uid}-p-default`}
            className="w-full"
            value={field.defaultValue ?? ""}
            onChange={(event) =>
              onPatch({ defaultValue: event.target.value || undefined })
            }
          >
            <NativeSelectOption value="">—</NativeSelectOption>
            {(field.options ?? []).map((o) => (
              <NativeSelectOption key={o} value={o}>
                {o}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Prop>
      ) : (
        ["text", "name", "email"].includes(field.type) &&
        text("defaultValue", labels.defaultValue)
      )}
      {textual && (
        <Prop id={`${uid}-p-validation`} label={labels.validation}>
          <NativeSelect
            id={`${uid}-p-validation`}
            className="w-full"
            value={field.validation ?? "none"}
            onChange={(event) =>
              onPatch({ validation: event.target.value as SigningValidation })
            }
          >
            {(Object.keys(labels.validations) as SigningValidation[]).map(
              (v) => (
                <NativeSelectOption key={v} value={v}>
                  {labels.validations[v]}
                </NativeSelectOption>
              )
            )}
          </NativeSelect>
        </Prop>
      )}
      {textual &&
        field.validation === "regex" &&
        text("pattern", labels.pattern)}
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-xs font-medium">
          {labels.position}
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {number("x", labels.x)}
          {number("y", labels.y)}
          {number("width", labels.width)}
          {number("height", labels.height)}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-2">
        {!["signature", "initials", "stamp", "checkbox"].includes(field.type) &&
          number("fontSize", labels.fontSize)}
        <div className="flex flex-col gap-1">
          <Label
            htmlFor={`${uid}-p-page`}
            className="text-xs text-muted-foreground"
          >
            {labels.page}
          </Label>
          <NativeSelect
            id={`${uid}-p-page`}
            size="sm"
            value={String(field.page)}
            onChange={(event) => onPatch({ page: Number(event.target.value) })}
          >
            {Array.from({ length: pageCount }, (_, i) => (
              <NativeSelectOption key={i} value={String(i + 1)}>
                {i + 1}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>
    </>
  )
}
