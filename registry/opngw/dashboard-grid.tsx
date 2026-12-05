"use client"

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  GripVerticalIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Width of a widget: S = a quarter, M = a third, L = half, XL = the full row (on large screens). */
export type WidgetSize = "s" | "m" | "l" | "xl"

export const WIDGET_SIZES: WidgetSize[] = ["s", "m", "l", "xl"]

/**
 * Column span of each size in the 12-column grid, by the grid's own width (a container query, so
 * a dashboard beside a sidebar gets fewer columns): narrow 12, from 42rem 6 or 12, from 56rem 3–12.
 */
const SPAN: Record<WidgetSize, string> = {
  s: "col-span-12 @2xl/grid:col-span-6 @4xl/grid:col-span-3",
  m: "col-span-12 @2xl/grid:col-span-6 @4xl/grid:col-span-4",
  l: "col-span-12 @2xl/grid:col-span-6 @4xl/grid:col-span-6",
  xl: "col-span-12",
}

/** The position and size of one widget; the layout is the ordered list of these. */
export interface DashboardLayoutItem {
  id: string
  size: WidgetSize
}

/** A widget on the grid: its layout entry, a name for the edit controls and its content. */
export interface DashboardWidget extends DashboardLayoutItem {
  /** Names the widget in the edit toolbar and announcements. */
  title: string
  content: React.ReactNode
  /** Sizes the widget may take; all by default. */
  sizes?: WidgetSize[]
}

/** The texts of the dashboard grid. */
export interface DashboardGridLabels {
  label: string
  /** Drag handle; `{widget}`. Arrow keys move the widget while it is focused. */
  handle: string
  earlier: string
  later: string
  remove: string
  /** Name of the size group; `{widget}`. */
  size: string
  sizes: Record<WidgetSize, string>
  /** Spoken size names. */
  sizeNames: Record<WidgetSize, string>
  /** Announced after a move: `{widget}`, `{position}`, `{count}`. */
  moved: string
  /** Announced after a resize: `{widget}`, `{size}`. */
  resized: string
  /** Announced after a removal: `{widget}`. */
  removed: string
}

export const DASHBOARD_GRID_LABELS: DashboardGridLabels = {
  label: "Dashboard",
  handle: "Move {widget}",
  earlier: "Move earlier",
  later: "Move later",
  remove: "Remove widget",
  size: "Size of {widget}",
  sizes: { s: "S", m: "M", l: "L", xl: "XL" },
  sizeNames: { s: "small", m: "medium", l: "large", xl: "full width" },
  moved: "{widget} moved to position {position} of {count}",
  resized: "{widget} is now {size}",
  removed: "{widget} removed",
}

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""))

/** The layout of the widgets, without their content. */
const layoutOf = (widgets: DashboardWidget[]): DashboardLayoutItem[] =>
  widgets.map(({ id, size }) => ({ id, size }))

/**
 * A responsive 12-column grid of dashboard widgets (each usually a `WidgetFrame`). In edit mode
 * every widget gets a toolbar: a drag handle (drag and drop to reorder; with the keyboard, the
 * arrow keys on the handle), earlier/later buttons, S/M/L/XL size buttons and remove. Every change
 * goes to `onLayoutChange` as the new ordered `{ id, size }` list, so the application keeps and
 * stores the layout (controlled); changes are announced to screen readers. `addSlot` is a tile at
 * the end in edit mode, e.g. a widget picker.
 */
export function DashboardGrid({
  widgets,
  editing = false,
  onLayoutChange,
  addSlot,
  labels: custom,
  className,
}: {
  /** In layout order. */
  widgets: DashboardWidget[]
  editing?: boolean
  onLayoutChange?: (layout: DashboardLayoutItem[]) => void
  /** Shown as the last tile in edit mode. */
  addSlot?: React.ReactNode
  labels?: Partial<DashboardGridLabels>
  className?: string
}) {
  const labels = { ...DASHBOARD_GRID_LABELS, ...custom }
  const [dragged, setDragged] = React.useState<string | null>(null)
  const [target, setTarget] = React.useState<number | null>(null)
  const [message, setMessage] = React.useState("")

  function move(id: string, to: number) {
    const from = widgets.findIndex((w) => w.id === id)
    if (from < 0) return
    const rest = widgets.filter((w) => w.id !== id)
    const index = Math.max(0, Math.min(rest.length, to))
    if (index === from) return
    rest.splice(index, 0, widgets[from])
    onLayoutChange?.(layoutOf(rest))
    setMessage(
      fill(labels.moved, {
        widget: widgets[from].title,
        position: index + 1,
        count: rest.length,
      })
    )
  }

  function resize(widget: DashboardWidget, size: WidgetSize) {
    if (widget.size === size) return
    onLayoutChange?.(
      layoutOf(widgets).map((w) => (w.id === widget.id ? { ...w, size } : w))
    )
    setMessage(
      fill(labels.resized, {
        widget: widget.title,
        size: labels.sizeNames[size],
      })
    )
  }

  function remove(widget: DashboardWidget) {
    onLayoutChange?.(layoutOf(widgets).filter((w) => w.id !== widget.id))
    setMessage(fill(labels.removed, { widget: widget.title }))
  }

  /** The drop index for the pointer over widget `index`: before it on its left half. */
  function dragOver(event: React.DragEvent<HTMLElement>, index: number) {
    if (!dragged) return
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
    const box = event.currentTarget.getBoundingClientRect()
    const after = event.clientX > box.left + box.width / 2
    const from = widgets.findIndex((w) => w.id === dragged)
    // Indices count without the dragged widget.
    let to = index + (after ? 1 : 0)
    if (from >= 0 && from < to) to -= 1
    setTarget(to)
  }

  function endDrag() {
    setDragged(null)
    setTarget(null)
  }

  const from = dragged ? widgets.findIndex((w) => w.id === dragged) : -1

  return (
    <div
      data-slot="dashboard-grid"
      data-editing={editing || undefined}
      role="list"
      aria-label={labels.label}
      className={cn("@container/grid grid grid-cols-12 gap-4", className)}
      onDragOver={(event) => {
        if (dragged) event.preventDefault()
      }}
      onDrop={(event) => {
        event.preventDefault()
        if (dragged && target !== null) move(dragged, target)
        endDrag()
      }}
    >
      {widgets.map((widget, index) => {
        // Where the drop marker sits relative to this widget, in the order without the dragged one.
        const restIndex = from >= 0 && index > from ? index - 1 : index
        const before = editing && dragged !== widget.id && target === restIndex
        const after =
          editing &&
          dragged !== widget.id &&
          target === restIndex + 1 &&
          index === widgets.length - 1
        const sizes = widget.sizes ?? WIDGET_SIZES
        return (
          <div
            key={widget.id}
            role="listitem"
            aria-label={widget.title}
            data-size={widget.size}
            draggable={editing}
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = "move"
              event.dataTransfer.setData("text/plain", widget.id)
              setDragged(widget.id)
            }}
            onDragEnd={endDrag}
            onDragOver={(event) => dragOver(event, index)}
            className={cn(
              "relative flex min-w-0 flex-col",
              SPAN[widget.size],
              editing &&
                "rounded-xl ring-1 ring-border ring-offset-4 ring-offset-background",
              dragged === widget.id && "opacity-40"
            )}
          >
            {(before || after) && (
              <span
                aria-hidden
                className={cn(
                  "absolute inset-y-0 z-10 w-1 rounded-full bg-primary",
                  before ? "-left-2.5" : "-right-2.5"
                )}
              />
            )}
            {editing && (
              <div className="mb-2 flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="cursor-grab active:cursor-grabbing"
                  aria-label={fill(labels.handle, { widget: widget.title })}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                      event.preventDefault()
                      move(widget.id, index - 1)
                    } else if (
                      event.key === "ArrowRight" ||
                      event.key === "ArrowDown"
                    ) {
                      event.preventDefault()
                      move(widget.id, index + 1)
                    }
                  }}
                >
                  <GripVerticalIcon />
                </Button>
                <span className="min-w-0 flex-1 truncate text-xs font-medium">
                  {widget.title}
                </span>
                <div
                  role="group"
                  aria-label={fill(labels.size, { widget: widget.title })}
                  className="inline-flex rounded-md bg-muted p-0.5"
                >
                  {sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={widget.size === size}
                      aria-label={labels.sizeNames[size]}
                      onClick={() => resize(widget, size)}
                      className={cn(
                        "h-6 min-w-7 rounded-[5px] px-1.5 text-[11px] font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
                        widget.size === size &&
                          "bg-background text-foreground shadow-xs"
                      )}
                    >
                      {labels.sizes[size]}
                    </button>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={labels.earlier}
                  disabled={index === 0}
                  onClick={() => move(widget.id, index - 1)}
                >
                  <ArrowLeftIcon />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={labels.later}
                  disabled={index === widgets.length - 1}
                  onClick={() => move(widget.id, index + 1)}
                >
                  <ArrowRightIcon />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={labels.remove}
                  onClick={() => remove(widget)}
                >
                  <XIcon />
                </Button>
              </div>
            )}
            <div
              className={cn(
                "flex min-h-0 flex-1 flex-col",
                editing && "pointer-events-none select-none"
              )}
            >
              {widget.content}
            </div>
          </div>
        )
      })}
      {editing && addSlot && (
        <div
          role="listitem"
          className="col-span-12 flex min-h-32 items-center justify-center rounded-xl border border-dashed p-4 @2xl/grid:col-span-6 @4xl/grid:col-span-4"
        >
          {addSlot}
        </div>
      )}
      <span aria-live="polite" className="sr-only">
        {message}
      </span>
    </div>
  )
}
