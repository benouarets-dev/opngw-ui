"use client"

import {
  EyeIcon,
  KeyRoundIcon,
  LinkIcon,
  MaximizeIcon,
  MinusIcon,
  PlusIcon,
  TableIcon,
} from "lucide-react"
import * as React from "react"

import type { StudioSchema, StudioTable } from "@/components/opngw/db-grid"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The texts of the diagram. */
export interface DbSchemaDiagramLabels {
  diagram: string
  zoomIn: string
  zoomOut: string
  fit: string
  /** `{table}`. */
  openTable: string
  /** `{count}`. */
  rows: string
  hint: string
}

export const DB_SCHEMA_DIAGRAM_LABELS: DbSchemaDiagramLabels = {
  diagram: "Schema diagram",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Fit to screen",
  openTable: "Open {table}",
  rows: "{count} rows",
  hint: "Drag to pan, ⌘ + scroll or +/− to zoom, 0 to fit.",
}

const NODE_WIDTH = 240
const HEADER = 36
const ROW = 24
const GAP_X = 110
const GAP_Y = 40

/** A table's place in the diagram. */
export interface DiagramNode {
  table: StudioTable
  x: number
  y: number
  width: number
  height: number
}

/** A foreign key line: from a column of one table to a column of another. */
export interface DiagramEdge {
  from: { table: string; column: string }
  to: { table: string; column: string }
}

function nodeHeight(table: StudioTable) {
  return HEADER + table.columns.length * ROW + 8
}

/**
 * A layered layout: referenced tables to the left of the tables that reference them (rank =
 * the longest chain of foreign keys), each layer ordered by the position of its parents.
 */
export function layoutSchema(schema: StudioSchema): {
  nodes: DiagramNode[]
  edges: DiagramEdge[]
  width: number
  height: number
} {
  const byName = new Map(schema.tables.map((t) => [t.name, t]))
  const edges: DiagramEdge[] = schema.tables.flatMap((t) =>
    t.columns.flatMap((c) =>
      c.references && byName.has(c.references.table)
        ? [
            {
              from: { table: t.name, column: c.name },
              to: { table: c.references.table, column: c.references.column },
            },
          ]
        : []
    )
  )
  const rank = new Map<string, number>()
  const visit = (name: string, path: Set<string>): number => {
    const known = rank.get(name)
    if (known !== undefined) return known
    if (path.has(name)) return 0
    path.add(name)
    const parents = edges
      .filter((e) => e.from.table === name && e.to.table !== name)
      .map((e) => e.to.table)
    const value =
      parents.length === 0
        ? 0
        : 1 + Math.max(...parents.map((p) => visit(p, path)))
    path.delete(name)
    rank.set(name, value)
    return value
  }
  for (const t of schema.tables) visit(t.name, new Set())
  const layers: StudioTable[][] = []
  for (const t of schema.tables) {
    const r = rank.get(t.name) ?? 0
    ;(layers[r] ??= []).push(t)
  }
  const nodes = new Map<string, DiagramNode>()
  let height = 0
  layers.forEach((layer, r) => {
    const center = (t: StudioTable) => {
      const ys = edges
        .filter((e) => e.from.table === t.name && nodes.has(e.to.table))
        .map((e) => {
          const n = nodes.get(e.to.table)!
          return n.y + n.height / 2
        })
      return ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : 0
    }
    const ordered =
      r === 0 ? layer : [...layer].sort((a, b) => center(a) - center(b))
    let y = 0
    for (const t of ordered) {
      const h = nodeHeight(t)
      nodes.set(t.name, {
        table: t,
        x: r * (NODE_WIDTH + GAP_X),
        y,
        width: NODE_WIDTH,
        height: h,
      })
      y += h + GAP_Y
    }
    height = Math.max(height, y - GAP_Y)
  })
  return {
    nodes: [...nodes.values()],
    edges,
    width: Math.max(0, layers.length * (NODE_WIDTH + GAP_X) - GAP_X),
    height,
  }
}

type View = { x: number; y: number; scale: number }

const clamp = (scale: number) => Math.min(2, Math.max(0.25, scale))

/**
 * An entity-relationship diagram of a schema: every table with its columns (primary keys and
 * foreign keys marked), a line from each foreign key to the column it references, coloured per
 * referenced table. Laid out in layers by foreign keys (`layoutSchema`, no layout library);
 * drag to pan, ⌘ + scroll or the buttons to zoom, 0 to fit. A click on a table calls
 * `onOpenTable`; hovering one highlights its lines.
 */
export function DbSchemaDiagram({
  schema,
  onOpenTable,
  activeTable,
  locale = "en-US",
  labels: custom,
  className,
}: {
  schema: StudioSchema
  onOpenTable?: (table: string) => void
  /** Marks a table (the open one). */
  activeTable?: string
  /** Locale of the row counts. */
  locale?: string
  labels?: Partial<DbSchemaDiagramLabels>
  className?: string
}) {
  const labels = { ...DB_SCHEMA_DIAGRAM_LABELS, ...custom }
  const layout = layoutSchema(schema)
  const [size, setSize] = React.useState({ width: 0, height: 0 })
  const [view, setView] = React.useState<View | null>(null)
  const [hover, setHover] = React.useState<string | null>(null)

  const fit = (): View => {
    if (size.width === 0 || layout.width === 0)
      return { x: 24, y: 24, scale: 1 }
    const pad = 48
    const scale = clamp(
      Math.min(
        (size.width - pad * 2) / layout.width,
        (size.height - pad * 2) / Math.max(1, layout.height),
        1.1
      )
    )
    return {
      scale,
      x: (size.width - layout.width * scale) / 2,
      y: Math.max(pad / 2, (size.height - layout.height * scale) / 2),
    }
  }
  const current = view ?? fit()
  // The view as last rendered, for the wheel listener (written in a ref callback, not in render).
  const latest = React.useRef<View>({ x: 0, y: 0, scale: 1 })
  const track = (node: HTMLDivElement | null) => {
    if (node) latest.current = current
  }

  const zoom = (factor: number, cx = size.width / 2, cy = size.height / 2) =>
    setView((v) => {
      const base = v ?? current
      const scale = clamp(base.scale * factor)
      const k = scale / base.scale
      return { scale, x: cx - (cx - base.x) * k, y: cy - (cy - base.y) * k }
    })

  const container = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return
      const observer = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect
        setSize((s) =>
          s.width === width && s.height === height ? s : { width, height }
        )
      })
      observer.observe(node)
      const onWheel = (event: WheelEvent) => {
        event.preventDefault()
        const rect = node.getBoundingClientRect()
        if (event.ctrlKey || event.metaKey) {
          const factor = Math.exp(-event.deltaY * 0.01)
          const cx = event.clientX - rect.left
          const cy = event.clientY - rect.top
          setView((view) => {
            const v = view ?? latest.current
            const scale = clamp(v.scale * factor)
            const k = scale / v.scale
            return { scale, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k }
          })
        } else {
          setView((view) => {
            const v = view ?? latest.current
            return { ...v, x: v.x - event.deltaX, y: v.y - event.deltaY }
          })
        }
      }
      node.addEventListener("wheel", onWheel, { passive: false })
      return () => {
        observer.disconnect()
        node.removeEventListener("wheel", onWheel)
      }
    },
    [setSize, setView, latest]
  )

  const nodes = new Map(layout.nodes.map((n) => [n.table.name, n]))
  const parentIndex = new Map(
    [...new Set(layout.edges.map((e) => e.to.table))].map((name, i) => [
      name,
      i,
    ])
  )
  const rowY = (node: DiagramNode, column: string) => {
    const i = node.table.columns.findIndex((c) => c.name === column)
    return node.y + HEADER + Math.max(0, i) * ROW + ROW / 2
  }

  const lines = layout.edges.map((edge, i) => {
    const from = nodes.get(edge.from.table)!
    const to = nodes.get(edge.to.table)!
    const y1 = rowY(from, edge.from.column)
    const y2 = rowY(to, edge.to.column)
    let d: string
    let ends: [number, number, number, number]
    if (from === to) {
      const x = from.x + from.width
      d = `M ${x} ${y1} C ${x + 60} ${y1}, ${x + 60} ${y2}, ${x} ${y2}`
      ends = [x, y1, x, y2]
    } else if (to.x + to.width <= from.x) {
      const x1 = from.x
      const x2 = to.x + to.width
      const bend = Math.max(40, (x1 - x2) / 2)
      d = `M ${x1} ${y1} C ${x1 - bend} ${y1}, ${x2 + bend} ${y2}, ${x2} ${y2}`
      ends = [x1, y1, x2, y2]
    } else {
      const x1 = from.x + from.width
      const x2 = to.x
      const bend = Math.max(40, Math.abs(x2 - x1) / 2)
      d = `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`
      ends = [x1, y1, x2, y2]
    }
    const color = `var(--chart-${((parentIndex.get(edge.to.table) ?? 0) % 5) + 1})`
    const lit =
      hover === null || hover === edge.from.table || hover === edge.to.table
    return (
      <g
        key={i}
        style={{ color }}
        className={cn("transition-opacity", lit ? "opacity-100" : "opacity-15")}
      >
        <path
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth={hover && lit ? 2 : 1.5}
        />
        <circle cx={ends[0]} cy={ends[1]} r={3} fill="currentColor" />
        <circle
          cx={ends[2]}
          cy={ends[3]}
          r={4}
          fill="var(--background)"
          stroke="currentColor"
          strokeWidth={1.5}
        />
      </g>
    )
  })

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.target !== event.currentTarget) return
    const step = 40
    const pan = (dx: number, dy: number) =>
      setView((v) => {
        const base = v ?? current
        return { ...base, x: base.x + dx, y: base.y + dy }
      })
    switch (event.key) {
      case "+":
      case "=":
        event.preventDefault()
        return zoom(1.2)
      case "-":
        event.preventDefault()
        return zoom(1 / 1.2)
      case "0":
        event.preventDefault()
        return setView(null)
      case "ArrowLeft":
        event.preventDefault()
        return pan(step, 0)
      case "ArrowRight":
        event.preventDefault()
        return pan(-step, 0)
      case "ArrowUp":
        event.preventDefault()
        return pan(0, step)
      case "ArrowDown":
        event.preventDefault()
        return pan(0, -step)
    }
  }

  return (
    <div
      data-slot="db-schema-diagram"
      className={cn(
        "relative min-h-0 flex-1 overflow-hidden bg-muted/20",
        className
      )}
    >
      <div
        ref={container}
        role="application"
        aria-label={labels.diagram}
        aria-roledescription={labels.diagram}
        aria-describedby="db-schema-diagram-hint"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest("button")) return
          const target = event.currentTarget
          target.setPointerCapture(event.pointerId)
          const start = { x: event.clientX, y: event.clientY }
          const origin = current
          target.style.cursor = "grabbing"
          const move = (e: PointerEvent) =>
            setView({
              ...origin,
              x: origin.x + e.clientX - start.x,
              y: origin.y + e.clientY - start.y,
            })
          const up = () => {
            target.style.cursor = ""
            target.removeEventListener("pointermove", move)
            target.removeEventListener("pointerup", up)
          }
          target.addEventListener("pointermove", move)
          target.addEventListener("pointerup", up)
        }}
        className="absolute inset-0 cursor-grab touch-none outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
        style={{
          backgroundImage:
            "radial-gradient(circle, var(--border) 1px, transparent 1px)",
          backgroundSize: `${20 * current.scale}px ${20 * current.scale}px`,
          backgroundPosition: `${current.x}px ${current.y}px`,
        }}
      >
        <div
          ref={track}
          className="absolute top-0 left-0 origin-top-left"
          style={{
            transform: `translate(${current.x}px, ${current.y}px) scale(${current.scale})`,
          }}
        >
          <svg
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 overflow-visible"
            width={layout.width}
            height={layout.height}
          >
            {lines}
          </svg>
          {layout.nodes.map((node) => {
            const t = node.table
            const active = activeTable === t.name
            const Icon = t.kind === "view" ? EyeIcon : TableIcon
            return (
              <div
                key={t.name}
                onPointerEnter={() => setHover(t.name)}
                onPointerLeave={() => setHover(null)}
                className={cn(
                  "absolute overflow-hidden rounded-lg border bg-card text-card-foreground shadow-xs",
                  active && "ring-2 ring-ring"
                )}
                style={{
                  left: node.x,
                  top: node.y,
                  width: node.width,
                  height: node.height,
                }}
              >
                <button
                  type="button"
                  aria-label={labels.openTable.replaceAll("{table}", t.name)}
                  onClick={() => onOpenTable?.(t.name)}
                  onFocus={() => setHover(t.name)}
                  onBlur={() => setHover(null)}
                  className="flex w-full items-center gap-2 border-b bg-muted/60 px-3 text-left outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
                  style={{ height: HEADER }}
                >
                  <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate font-mono text-xs font-medium">
                    {t.schema && t.schema !== "public" && t.schema !== "main"
                      ? `${t.schema}.${t.name}`
                      : t.name}
                  </span>
                  {t.rowCount !== undefined && (
                    <span className="font-mono text-[0.65rem] text-muted-foreground tabular-nums">
                      {labels.rows.replaceAll(
                        "{count}",
                        t.rowCount.toLocaleString(locale ?? "en-US")
                      )}
                    </span>
                  )}
                </button>
                <ul className="py-1">
                  {t.columns.map((c) => (
                    <li
                      key={c.name}
                      className="flex items-center gap-1.5 px-3 font-mono text-[0.7rem]"
                      style={{ height: ROW }}
                    >
                      {c.primaryKey ? (
                        <KeyRoundIcon className="size-3 shrink-0 text-warning" />
                      ) : c.references ? (
                        <LinkIcon className="size-3 shrink-0 text-muted-foreground" />
                      ) : (
                        <span className="size-3 shrink-0" />
                      )}
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate",
                          c.primaryKey && "font-medium"
                        )}
                      >
                        {c.name}
                      </span>
                      <span className="truncate text-muted-foreground">
                        {c.type}
                        {c.nullable ? "?" : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
      <p id="db-schema-diagram-hint" className="sr-only">
        {labels.hint}
      </p>
      <div className="absolute right-3 bottom-3 flex items-center gap-0.5 rounded-lg border bg-background p-0.5 shadow-xs">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={labels.zoomOut}
          onClick={() => zoom(1 / 1.2)}
        >
          <MinusIcon />
        </Button>
        <span className="w-11 text-center font-mono text-xs text-muted-foreground tabular-nums">
          {Math.round(current.scale * 100)}%
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={labels.zoomIn}
          onClick={() => zoom(1.2)}
        >
          <PlusIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={labels.fit}
          onClick={() => setView(null)}
        >
          <MaximizeIcon />
        </Button>
      </div>
    </div>
  )
}
