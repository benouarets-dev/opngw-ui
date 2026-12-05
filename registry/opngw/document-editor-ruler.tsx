"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/** Accessible names of the ruler and its handles. */
export interface RulerLabels {
  ruler: string
  leftMargin: string
  rightMargin: string
  leftIndent: string
  firstLineIndent: string
}

type Handle = "marginLeft" | "marginRight" | "indent" | "firstLine"

const UNIT_PX = { cm: 96 / 2.54, in: 96 }

/**
 * A horizontal ruler like Word's: the grey margins, ticks in centimetres or inches counted from
 * the left margin, draggable margin boundaries and the left and first-line indent markers of the
 * current paragraph. Handles are sliders: arrow keys move them by a quarter centimetre or an
 * eighth of an inch. Values are committed when a drag ends.
 */
export function DocumentRuler({
  pageWidth,
  scale,
  unit,
  marginLeft,
  marginRight,
  indent,
  firstLine,
  indentDisabled,
  onMargins,
  onIndent,
  labels,
  className,
}: {
  /** Sheet width in unscaled CSS pixels. */
  pageWidth: number
  scale: number
  unit: "cm" | "in"
  /** Margins in unscaled CSS pixels. */
  marginLeft: number
  marginRight: number
  /** Left indent of the current paragraph, in px from the left margin. */
  indent: number
  /** First-line indent in px, relative to the left indent (negative: hanging). */
  firstLine: number
  indentDisabled?: boolean
  onMargins: (left: number, right: number) => void
  onIndent: (indent: number, firstLine: number) => void
  labels: RulerLabels
  className?: string
}) {
  const [drag, setDrag] = React.useState<{
    handle: Handle
    startX: number
    start: number
    value: number
  } | null>(null)
  const unitPx = UNIT_PX[unit]
  const step = unit === "cm" ? unitPx / 4 : unitPx / 8
  const minText = unitPx

  const value = (handle: Handle) =>
    drag?.handle === handle
      ? drag.value
      : handle === "marginLeft"
        ? marginLeft
        : handle === "marginRight"
          ? marginRight
          : handle === "indent"
            ? indent
            : firstLine
  const left = value("marginLeft")
  const right = value("marginRight")
  const ind = value("indent")
  const first = value("firstLine")
  const textWidth = pageWidth - left - right

  const clamp = (handle: Handle, v: number) => {
    switch (handle) {
      case "marginLeft":
        return Math.max(0, Math.min(v, pageWidth - right - minText))
      case "marginRight":
        return Math.max(0, Math.min(v, pageWidth - left - minText))
      case "indent":
        return Math.max(0, Math.min(v, textWidth - minText))
      case "firstLine":
        return Math.max(-ind, Math.min(v, textWidth - ind - minText / 2))
    }
  }

  const dragStart = (handle: Handle, el: HTMLElement) =>
    el.dataset.dragX === undefined
      ? undefined
      : {
          handle,
          startX: Number(el.dataset.dragX),
          start: Number(el.dataset.dragStart),
        }

  const dragValue = (
    from: { handle: Handle; startX: number; start: number },
    clientX: number
  ) => {
    const sign = from.handle === "marginRight" ? -1 : 1
    return clamp(
      from.handle,
      from.start + (sign * (clientX - from.startX)) / scale
    )
  }

  const commit = (handle: Handle, v: number) => {
    const snapped = Math.round(v / step) * step
    if (handle === "marginLeft") onMargins(snapped, marginRight)
    else if (handle === "marginRight") onMargins(marginLeft, snapped)
    else if (handle === "indent") onIndent(snapped, firstLine)
    else onIndent(indent, snapped)
  }

  const handleProps = (handle: Handle, label: string, now: number) => ({
    role: "slider" as const,
    tabIndex:
      handle === "indent" || handle === "firstLine"
        ? indentDisabled
          ? -1
          : 0
        : 0,
    "aria-label": label,
    "aria-valuenow": Math.round((now / unitPx) * 100) / 100,
    "aria-valuetext": `${(now / unitPx).toFixed(2)} ${unit}`,
    "aria-disabled":
      (handle === "indent" || handle === "firstLine") && indentDisabled
        ? true
        : undefined,
    title: label,
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return
      if ((handle === "indent" || handle === "firstLine") && indentDisabled)
        return
      event.preventDefault()
      event.currentTarget.setPointerCapture(event.pointerId)
      // The drag start lives on the handle, so later events read it before React re-renders.
      const el = event.currentTarget
      el.dataset.dragX = String(event.clientX)
      el.dataset.dragStart = String(now)
      setDrag({ handle, startX: event.clientX, start: now, value: now })
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      const from = dragStart(handle, event.currentTarget)
      if (!from) return
      setDrag({ ...from, value: dragValue(from, event.clientX) })
    },
    onPointerUp: (event: React.PointerEvent<HTMLElement>) => {
      const from = dragStart(handle, event.currentTarget)
      if (!from) return
      delete event.currentTarget.dataset.dragX
      setDrag(null)
      if (event.clientX !== from.startX) {
        commit(handle, dragValue(from, event.clientX))
      }
    },
    onPointerCancel: (event: React.PointerEvent<HTMLElement>) => {
      delete event.currentTarget.dataset.dragX
      setDrag(null)
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      const dir =
        event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
      if (
        !dir ||
        ((handle === "indent" || handle === "firstLine") && indentDisabled)
      )
        return
      event.preventDefault()
      const sign = handle === "marginRight" ? -1 : 1
      commit(handle, clamp(handle, now + dir * sign * step))
    },
  })

  const ticks: React.ReactNode[] = []
  const minor = unit === "cm" ? unitPx / 4 : unitPx / 8
  for (const dir of [-1, 1]) {
    for (let i = dir === 1 ? 0 : 1; ; i++) {
      const x = left + dir * i * minor
      if (x < 0 || x > pageWidth) break
      const perUnit = unit === "cm" ? 4 : 8
      const whole = i % perUnit === 0
      const half = i % (perUnit / 2) === 0
      const sx = x * scale
      if (whole && i > 0) {
        ticks.push(
          <text
            key={`${dir}-${i}`}
            x={sx}
            y={13.5}
            textAnchor="middle"
            className="fill-current text-[9px]"
          >
            {i / perUnit}
          </text>
        )
      } else if (!whole) {
        ticks.push(
          <line
            key={`${dir}-${i}`}
            x1={sx}
            x2={sx}
            y1={half ? 6 : 8.5}
            y2={half ? 14 : 11.5}
            className="stroke-current"
            strokeWidth={1}
          />
        )
      }
    }
  }

  const px = (v: number) => `${v * scale}px`
  const guide = drag ? (
    <span
      aria-hidden
      className="pointer-events-none absolute top-full h-[200vh] w-px border-l border-dashed border-primary/60"
      style={{
        left: px(
          drag.handle === "marginLeft"
            ? drag.value
            : drag.handle === "marginRight"
              ? pageWidth - drag.value
              : drag.handle === "indent"
                ? left + drag.value
                : left + ind + drag.value
        ),
      }}
    />
  ) : null

  return (
    <div
      role="group"
      aria-label={labels.ruler}
      className={cn(
        "relative h-5 rounded-sm bg-muted-foreground/15 text-muted-foreground select-none",
        className
      )}
      style={{ width: px(pageWidth) }}
    >
      <div
        aria-hidden
        className="absolute inset-y-0 bg-background"
        style={{ left: px(left), width: px(textWidth) }}
      />
      <svg
        aria-hidden
        className="absolute inset-0 overflow-visible"
        width={pageWidth * scale}
        height={20}
      >
        {ticks}
      </svg>
      <span
        {...handleProps("marginLeft", labels.leftMargin, left)}
        className="absolute inset-y-0 w-2 -translate-x-1/2 cursor-col-resize rounded-sm outline-none hover:bg-primary/20 focus-visible:bg-primary/30"
        style={{ left: px(left) }}
      />
      <span
        {...handleProps("marginRight", labels.rightMargin, right)}
        className="absolute inset-y-0 w-2 -translate-x-1/2 cursor-col-resize rounded-sm outline-none hover:bg-primary/20 focus-visible:bg-primary/30"
        style={{ left: px(pageWidth - right) }}
      />
      <span
        {...handleProps("firstLine", labels.firstLineIndent, first)}
        className={cn(
          "absolute top-0 h-2 w-2.5 -translate-x-1/2 cursor-ew-resize outline-none focus-visible:ring-2 focus-visible:ring-ring",
          indentDisabled && "pointer-events-none opacity-40"
        )}
        style={{ left: px(left + ind + first) }}
      >
        <svg viewBox="0 0 10 8" className="size-full fill-foreground/70">
          <path d="M0 0h10L5 8z" />
        </svg>
      </span>
      <span
        {...handleProps("indent", labels.leftIndent, ind)}
        className={cn(
          "absolute bottom-0 h-2 w-2.5 -translate-x-1/2 cursor-ew-resize outline-none focus-visible:ring-2 focus-visible:ring-ring",
          indentDisabled && "pointer-events-none opacity-40"
        )}
        style={{ left: px(left + ind) }}
      >
        <svg viewBox="0 0 10 8" className="size-full fill-foreground/70">
          <path d="M5 0l5 8H0z" />
        </svg>
      </span>
      {guide}
    </div>
  )
}
