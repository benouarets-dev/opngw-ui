"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/** The texts of the split view. */
export interface SplitViewLabels {
  /** Accessible name of the divider. */
  resize: string
}

export const SPLIT_VIEW_LABELS: SplitViewLabels = {
  resize: "Resize panes",
}

/**
 * Two panes with a draggable divider: side by side (`orientation="horizontal"`) or stacked. The
 * size of the first pane is a percentage, controlled (`size`, `onSizeChange`) or internal, kept
 * between `min` and `max`. The divider is a `separator` with arrow keys (±2 %, Shift ±10 %), Home /
 * End and a double click to reset; dragging uses pointer capture. `collapsed` hides the first pane.
 * On small screens the panes stack unless `responsive={false}`.
 */
export function SplitView({
  first,
  second,
  orientation = "horizontal",
  size: sizeProp,
  defaultSize = 40,
  onSizeChange,
  min = 15,
  max = 85,
  collapsed = false,
  responsive = true,
  labels: custom,
  className,
}: {
  /** The first pane (left or top). */
  first: React.ReactNode
  /** The second pane; takes the rest of the space. */
  second: React.ReactNode
  /** `horizontal` side by side, `vertical` stacked. */
  orientation?: "horizontal" | "vertical"
  /** Size of the first pane in percent (controlled). */
  size?: number
  /** Initial size in percent, and the size a double click resets to. */
  defaultSize?: number
  onSizeChange?: (size: number) => void
  /** Smallest size of the first pane in percent. */
  min?: number
  /** Largest size of the first pane in percent. */
  max?: number
  /** Hide the first pane and the divider. */
  collapsed?: boolean
  /** Stack the panes below `md` (horizontal only); the divider hides there. */
  responsive?: boolean
  /** Texts; see `SPLIT_VIEW_LABELS`. */
  labels?: Partial<SplitViewLabels>
  className?: string
}) {
  const labels = { ...SPLIT_VIEW_LABELS, ...custom }
  const [sizeState, setSizeState] = React.useState(defaultSize)
  const size = sizeProp ?? sizeState
  const box = React.useRef<HTMLDivElement>(null)
  const horizontal = orientation === "horizontal"
  const set = (next: number) => {
    const clamped = Math.round(Math.max(min, Math.min(max, next)) * 10) / 10
    setSizeState(clamped)
    onSizeChange?.(clamped)
  }
  const fromPointer = (event: React.PointerEvent) => {
    const r = box.current?.getBoundingClientRect()
    if (!r) return
    set(
      horizontal
        ? ((event.clientX - r.left) / r.width) * 100
        : ((event.clientY - r.top) / r.height) * 100
    )
  }
  return (
    <div
      ref={box}
      data-slot="split-view"
      data-orientation={orientation}
      className={cn(
        "flex min-h-0 overflow-hidden rounded-xl border",
        horizontal
          ? responsive
            ? "flex-col md:flex-row"
            : "flex-row"
          : "flex-col",
        className
      )}
      style={{ "--split": `${size}%` } as React.CSSProperties}
    >
      {!collapsed && (
        <div
          className={cn(
            "min-h-0 min-w-0 overflow-auto",
            horizontal && responsive && "max-md:border-b",
            horizontal
              ? responsive
                ? "md:shrink-0 md:basis-(--split)"
                : "shrink-0 basis-(--split)"
              : "shrink-0 basis-(--split)"
          )}
        >
          {first}
        </div>
      )}
      {!collapsed && (
        <div
          role="separator"
          tabIndex={0}
          aria-label={labels.resize}
          aria-orientation={horizontal ? "vertical" : "horizontal"}
          aria-valuenow={Math.round(size)}
          aria-valuemin={min}
          aria-valuemax={max}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId))
              fromPointer(event)
          }}
          onDoubleClick={() => set(defaultSize)}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 10 : 2
            const back = horizontal ? "ArrowLeft" : "ArrowUp"
            const fwd = horizontal ? "ArrowRight" : "ArrowDown"
            if (event.key === back) set(size - step)
            else if (event.key === fwd) set(size + step)
            else if (event.key === "Home") set(min)
            else if (event.key === "End") set(max)
            else return
            event.preventDefault()
          }}
          className={cn(
            "group relative shrink-0 touch-none bg-border outline-none focus-visible:bg-ring",
            horizontal
              ? cn(
                  "cursor-col-resize",
                  responsive ? "h-px max-md:hidden md:h-auto md:w-px" : "w-px"
                )
              : "h-px cursor-row-resize",
            "after:absolute after:-inset-1.5 after:content-['']"
          )}
        >
          <span
            aria-hidden
            className={cn(
              "absolute top-1/2 left-1/2 z-10 -translate-1/2 rounded-full border bg-background opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100",
              horizontal ? "h-8 w-1.5" : "h-1.5 w-8",
              horizontal && responsive && "max-md:hidden"
            )}
          />
        </div>
      )}
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">{second}</div>
    </div>
  )
}
