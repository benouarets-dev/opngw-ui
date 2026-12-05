"use client"

import {
  Maximize2Icon,
  RotateCcwIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "lucide-react"
import { useCallback, useId, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

/** The texts of the diagram. */
export interface DiagramLabels {
  /** Name of the enlarge button; `{title}` is replaced. */
  enlarge: string
  /** Name of the inline region that scrolls sideways; `{title}` is replaced. */
  scrollable: string
  zoomIn: string
  zoomOut: string
  reset: string
  /** Name of the pan and zoom area in the dialog. */
  viewport: string
  /** How to use the pan and zoom area. */
  hint: string
}

export const DIAGRAM_LABELS: DiagramLabels = {
  enlarge: "Enlarge diagram: {title}",
  scrollable: "{title} (scrollable)",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  reset: "Reset zoom",
  viewport: "Diagram",
  hint: "Drag or use the arrow keys to pan; scroll, pinch or press + and − to zoom, 0 to reset.",
}

const MIN = 0.25
const MAX = 8

/**
 * Gives every id of an SVG string, and the references to it, a prefix, so a second copy (the
 * enlarged one) does not take the markers, gradients and titles of the first.
 */
function prefixIds(svg: string, prefix: string) {
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
  let out = svg
  for (const id of new Set(ids)) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    out = out
      .replace(new RegExp(`(\\sid=")${escaped}"`, "g"), `$1${prefix}${id}"`)
      .replace(new RegExp(`#${escaped}(?![\\w-])`, "g"), `#${prefix}${id}`)
      .replace(
        new RegExp(
          `(aria-(?:labelledby|describedby)="[^"]*?)\\b${escaped}\\b`,
          "g"
        ),
        `$1${prefix}${id}`
      )
  }
  return out
}

function PanZoom({
  children,
  labels,
}: {
  children: React.ReactNode
  labels: DiagramLabels
}) {
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 })
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<number | undefined>(undefined)
  const hint = useId()

  /** Zooms by `factor` around a point given relative to the viewport's center. */
  const zoom = useCallback((factor: number, cx = 0, cy = 0) => {
    setView((v) => {
      const scale = Math.min(MAX, Math.max(MIN, v.scale * factor))
      const k = scale / v.scale
      return { scale, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k }
    })
  }, [])

  // The wheel listener must not be passive to keep the page from scrolling, which React's
  // onWheel is; so it is bound by a ref callback with cleanup.
  const bindWheel = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return
      const onWheel = (event: WheelEvent) => {
        event.preventDefault()
        const r = node.getBoundingClientRect()
        zoom(
          Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.002)),
          event.clientX - r.left - r.width / 2,
          event.clientY - r.top - r.height / 2
        )
      }
      node.addEventListener("wheel", onWheel, { passive: false })
      return () => node.removeEventListener("wheel", onWheel)
    },
    [zoom]
  )

  const distance = () => {
    const [a, b] = [...pointers.current.values()]
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : undefined
  }

  return (
    <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg border bg-background">
      <div
        ref={bindWheel}
        tabIndex={0}
        role="group"
        aria-label={labels.viewport}
        aria-describedby={hint}
        className="flex size-full cursor-grab touch-none items-center justify-center outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset active:cursor-grabbing"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          pointers.current.set(event.pointerId, {
            x: event.clientX,
            y: event.clientY,
          })
          pinch.current = distance()
        }}
        onPointerMove={(event) => {
          const last = pointers.current.get(event.pointerId)
          if (!last) return
          pointers.current.set(event.pointerId, {
            x: event.clientX,
            y: event.clientY,
          })
          if (pointers.current.size > 1) {
            const next = distance()
            if (next && pinch.current) zoom(next / pinch.current)
            pinch.current = next
            return
          }
          const dx = event.clientX - last.x
          const dy = event.clientY - last.y
          setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }))
        }}
        onPointerUp={(event) => {
          pointers.current.delete(event.pointerId)
          pinch.current = distance()
        }}
        onPointerCancel={(event) => {
          pointers.current.delete(event.pointerId)
          pinch.current = distance()
        }}
        onKeyDown={(event) => {
          const step = 40
          const moves: Record<string, [number, number]> = {
            ArrowLeft: [step, 0],
            ArrowRight: [-step, 0],
            ArrowUp: [0, step],
            ArrowDown: [0, -step],
          }
          if (event.key in moves) {
            const [dx, dy] = moves[event.key]
            setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }))
          } else if (event.key === "+" || event.key === "=") zoom(1.25)
          else if (event.key === "-" || event.key === "_") zoom(0.8)
          else if (event.key === "0") setView({ scale: 1, x: 0, y: 0 })
          else return
          event.preventDefault()
        }}
      >
        <div
          style={{
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          }}
          className="origin-center"
        >
          {children}
        </div>
      </div>
      <p id={hint} className="sr-only">
        {labels.hint}
      </p>
      <div className="absolute right-2 bottom-2 flex items-center gap-1 rounded-lg border bg-background/90 p-1 shadow-sm backdrop-blur-sm">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={labels.zoomOut}
          disabled={view.scale <= MIN}
          onClick={() => zoom(0.8)}
        >
          <ZoomOutIcon />
        </Button>
        <span className="w-12 text-center font-mono text-xs text-muted-foreground tabular-nums">
          {Math.round(view.scale * 100)}%
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={labels.zoomIn}
          disabled={view.scale >= MAX}
          onClick={() => zoom(1.25)}
        >
          <ZoomInIcon />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={labels.reset}
          onClick={() => setView({ scale: 1, x: 0, y: 0 })}
        >
          <RotateCcwIcon />
        </Button>
      </div>
    </div>
  )
}

/**
 * A diagram in a docs article: an SVG rendered ahead of time (for example Mermaid at build time,
 * which keeps any diagram library out of the browser) or any SVG element as children. With CSS
 * variables in the SVG (`var(--foreground)`), one render follows the light and the dark theme.
 * Narrow screens scroll it sideways instead of shrinking it below legibility; the enlarge button
 * opens it in a dialog that fills the screen with pan (drag, arrow keys) and zoom (wheel, pinch,
 * buttons, + and −). Title and description caption the figure and name the dialog.
 */
export function Diagram({
  svg,
  children,
  width = 640,
  title,
  description,
  labels: custom,
  className,
}: {
  /** The `<svg>` markup; its ids are prefixed in the enlarged copy. */
  svg?: string
  /** An SVG element instead of `svg`. */
  children?: React.ReactNode
  /** The natural width in CSS pixels (the viewBox width). */
  width?: number
  title: string
  description?: string
  labels?: Partial<DiagramLabels>
  className?: string
}) {
  const labels = { ...DIAGRAM_LABELS, ...custom }
  const art = (copy: boolean) =>
    svg ? (
      <div
        // A pre-rendered SVG of your own build, not user input.
        dangerouslySetInnerHTML={{
          __html: copy ? prefixIds(svg, "zoom-") : svg,
        }}
      />
    ) : (
      children
    )
  return (
    <figure
      data-slot="diagram"
      className={cn(
        "relative flex flex-col overflow-hidden rounded-xl border",
        className
      )}
    >
      <Dialog>
        <DialogTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={labels.enlarge.replace("{title}", title)}
              className="absolute top-2 right-2 z-10 bg-background/80 text-muted-foreground backdrop-blur-sm"
            />
          }
        >
          <Maximize2Icon />
        </DialogTrigger>
        <DialogContent className="flex h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-none flex-col sm:max-w-none">
          <div className="pr-10">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription className={cn(!description && "sr-only")}>
              {description ?? labels.hint}
            </DialogDescription>
          </div>
          <PanZoom labels={labels}>
            <div
              className="[&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
              style={{ width: Math.max(width, 640) }}
            >
              {art(true)}
            </div>
          </PanZoom>
        </DialogContent>
      </Dialog>
      <div
        tabIndex={0}
        role="region"
        aria-label={labels.scrollable.replace("{title}", title)}
        className="overflow-x-auto overscroll-x-contain outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
      >
        <div
          className="mx-auto p-2 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
          style={{
            width: "100%",
            maxWidth: width,
            minWidth: Math.min(width, 560),
          }}
        >
          {art(false)}
        </div>
      </div>
      <figcaption className="flex flex-col gap-0.5 border-t bg-muted/40 px-4 py-2.5 text-sm dark:bg-muted/20">
        <span className="font-medium">{title}</span>
        {description && (
          <span className="text-muted-foreground">{description}</span>
        )}
      </figcaption>
    </figure>
  )
}
