"use client"

import * as React from "react"

import { fillLabel } from "@/components/opngw/analytics-format"
import { layoutSankey, sankeyRibbon } from "@/components/opngw/sankey-layout"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

/** A page sequence of visits and how many visits took it (aggregated, no visitor ids). */
export interface JourneyPath {
  /** Pages in order, the entry page first. */
  steps: string[]
  count: number
}

/** The texts of the user journey. */
export interface UserJourneyLabels {
  entry: string
  allEntries: string
  other: string
  /** Column header: `{n}`. */
  step: string
  /** Node tooltip: `{page}`, `{visits}`, `{exits}`. */
  node: string
  /** Link tooltip: `{from}`, `{to}`, `{visits}`. */
  link: string
  /** Accessible summary: `{visits}`, `{steps}`, `{top}`. */
  summary: string
  empty: string
}

export const USER_JOURNEY_LABELS: UserJourneyLabels = {
  entry: "Entry page",
  allEntries: "All entry pages",
  other: "Other",
  step: "Step {n}",
  node: "{page}: {visits} visits, {exits} left here",
  link: "{from} → {to}: {visits} visits",
  summary: "Paths of {visits} visits over {steps} steps; most common: {top}",
  empty: "No journeys for this selection",
}

const OTHER = "\u0000other"
const WIDTH = 1000
const NODE = 10
const GAP = 10

interface Node {
  column: number
  key: string
  value: number
  exits: number
  y: number
  h: number
  color: string
}

interface Link {
  source: Node
  target: Node
  value: number
  sy: number
  ty: number
  w: number
}

/**
 * Where visitors go from their entry page: a simple SVG Sankey over the first steps of their
 * visits (no chart library). Each column is a step, each node a page sized by the visits on it
 * (the less common ones grouped as "Other"), each ribbon the visits moving on; what leaves the
 * site is the gap below a node's outgoing ribbons. Pick an entry page to follow only its visits;
 * clicking a node calls `onSelect` with the page (filter on it). Prop-driven.
 */
export function UserJourney({
  paths,
  steps = 4,
  nodesPerStep = 6,
  entry: entryProp,
  defaultEntry = "",
  onEntryChange,
  onSelect,
  height = 420,
  locale = "en-US",
  labels: custom,
  className,
}: {
  paths: JourneyPath[]
  /** Columns shown. */
  steps?: number
  /** Pages per column before the rest is grouped. */
  nodesPerStep?: number
  /** Only journeys from this entry page; `""` for all. */
  entry?: string
  defaultEntry?: string
  onEntryChange?: (entry: string) => void
  onSelect?: (page: string) => void
  /** Height of the drawing in SVG units (the width is 1000). */
  height?: number
  locale?: string
  labels?: Partial<UserJourneyLabels>
  className?: string
}) {
  const labels = { ...USER_JOURNEY_LABELS, ...custom }
  const [entryState, setEntryState] = React.useState(defaultEntry)
  const entry = entryProp ?? entryState
  const [hover, setHover] = React.useState<string | null>(null)
  const number = new Intl.NumberFormat(locale ?? "en-US")

  const entries = new Map<string, number>()
  for (const p of paths)
    if (p.steps[0])
      entries.set(p.steps[0], (entries.get(p.steps[0]) ?? 0) + p.count)
  const entryOptions = [...entries.entries()].sort((a, b) => b[1] - a[1])
  const chosen = paths.filter(
    (p) => p.steps.length > 0 && (!entry || p.steps[0] === entry)
  )
  const total = chosen.reduce((s, p) => s + p.count, 0)

  // Top pages per column; the rest becomes "Other".
  const keep: Set<string>[] = []
  for (let c = 0; c < steps; c++) {
    const counts = new Map<string, number>()
    for (const p of chosen)
      if (p.steps[c])
        counts.set(p.steps[c], (counts.get(p.steps[c]) ?? 0) + p.count)
    keep.push(
      new Set(
        [...counts.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, nodesPerStep)
          .map(([k]) => k)
      )
    )
  }
  const keyAt = (p: JourneyPath, c: number) =>
    keep[c].has(p.steps[c]) ? p.steps[c] : OTHER

  const nodes = new Map<string, Node>()
  const linkValues = new Map<string, number>()
  const id = (c: number, key: string) => `${c}|${key}`
  for (const p of chosen) {
    const len = Math.min(steps, p.steps.length)
    for (let c = 0; c < len; c++) {
      const k = id(c, keyAt(p, c))
      const node = nodes.get(k) ?? {
        column: c,
        key: keyAt(p, c),
        value: 0,
        exits: 0,
        y: 0,
        h: 0,
        color: "",
      }
      node.value += p.count
      if (c === len - 1 && p.steps.length === len) node.exits += p.count
      nodes.set(k, node)
      if (c > 0) {
        const l = `${id(c - 1, keyAt(p, c - 1))}>${k}`
        linkValues.set(l, (linkValues.get(l) ?? 0) + p.count)
      }
    }
  }

  // Layout (shared with sankey-chart): columns spread across the width, nodes stacked by size,
  // "Other" last.
  const layout = layoutSankey({
    nodes: [...nodes.entries()].map(([k, n]) => ({
      key: k,
      column: n.column,
      value: n.value,
    })),
    links: [...linkValues].map(([k, value]) => {
      const [source, target] = k.split(">")
      return { source, target, value }
    }),
    width: WIDTH,
    height,
    nodeWidth: NODE,
    gap: GAP,
    columns: steps,
    compare: (a, b) => {
      const ka = nodes.get(a.key)?.key
      const kb = nodes.get(b.key)?.key
      return ka === OTHER ? 1 : kb === OTHER ? -1 : b.value - a.value
    },
  })
  const placed = new Map(layout.nodes.map((p) => [p.key, p]))
  for (const [k, n] of nodes) {
    const p = placed.get(k)
    if (!p) continue
    n.y = p.y
    n.h = p.h
    n.color =
      n.key === OTHER
        ? "var(--muted-foreground)"
        : `var(--chart-${(p.index % 5) + 1})`
  }
  const x = (c: number) => layout.columns[c]?.[0]?.x ?? 0
  const links: Link[] = layout.links.map((l) => ({
    source: nodes.get(l.source.key)!,
    target: nodes.get(l.target.key)!,
    value: l.value,
    sy: l.sy,
    ty: l.ty,
    w: l.w,
  }))

  const pageName = (key: string) => (key === OTHER ? labels.other : key)
  const nodeId = (n: Node) => id(n.column, n.key)
  const lit = (l: Link) =>
    hover === null || hover === nodeId(l.source) || hover === nodeId(l.target)
  const topPath = [...chosen].sort((a, b) => b.count - a.count)[0]
  const summary = topPath
    ? fillLabel(labels.summary, {
        visits: number.format(total),
        steps,
        top: `${topPath.steps.slice(0, steps).join(" → ")} (${number.format(topPath.count)})`,
      })
    : labels.empty
  const ribbon = (l: Link) =>
    sankeyRibbon(
      {
        source: { x: x(l.source.column) },
        target: { x: x(l.target.column) },
        sy: l.sy,
        ty: l.ty,
        w: l.w,
      },
      NODE
    )

  return (
    <div
      data-slot="user-journey"
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <NativeSelect
          size="sm"
          aria-label={labels.entry}
          value={entry}
          onChange={(e) => {
            setEntryState(e.target.value)
            onEntryChange?.(e.target.value)
          }}
          className="max-w-72"
        >
          <NativeSelectOption value="">{labels.allEntries}</NativeSelectOption>
          {entryOptions.map(([page, count]) => (
            <NativeSelectOption key={page} value={page}>
              {page} ({number.format(count)})
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <div
          aria-hidden
          className="ml-auto hidden gap-2 text-xs text-muted-foreground sm:flex"
        >
          {Array.from({ length: steps }, (_, c) => (
            <span key={c}>{fillLabel(labels.step, { n: c + 1 })}</span>
          ))}
        </div>
      </div>
      {total === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${WIDTH} ${height}`}
            role="group"
            aria-label={summary}
            className="h-auto w-full min-w-[40rem] overflow-visible text-[11px]"
            onPointerLeave={() => setHover(null)}
          >
            <g aria-hidden>
              {links.map((l) => (
                <path
                  key={`${nodeId(l.source)}>${nodeId(l.target)}`}
                  d={ribbon(l)}
                  fill={l.source.color}
                  fillOpacity={lit(l) ? (hover ? 0.42 : 0.22) : 0.06}
                  className="transition-[fill-opacity]"
                >
                  <title>
                    {fillLabel(labels.link, {
                      from: pageName(l.source.key),
                      to: pageName(l.target.key),
                      visits: number.format(l.value),
                    })}
                  </title>
                </path>
              ))}
            </g>
            {[...nodes.values()].map((n) => {
              const last = n.column === steps - 1
              const tx = last ? x(n.column) - 6 : x(n.column) + NODE + 6
              const text = fillLabel(labels.node, {
                page: pageName(n.key),
                visits: number.format(n.value),
                exits: number.format(n.exits),
              })
              const clickable = onSelect && n.key !== OTHER
              return (
                <g
                  key={nodeId(n)}
                  role={clickable ? "button" : "img"}
                  tabIndex={clickable ? 0 : undefined}
                  aria-label={text}
                  className={cn(
                    "outline-none focus-visible:[&>rect]:stroke-ring",
                    clickable && "cursor-pointer"
                  )}
                  onPointerEnter={() => setHover(nodeId(n))}
                  onFocus={() => setHover(nodeId(n))}
                  onBlur={() => setHover(null)}
                  onClick={() => clickable && onSelect(n.key)}
                  onKeyDown={(e) => {
                    if (clickable && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault()
                      onSelect(n.key)
                    }
                  }}
                >
                  <title>{text}</title>
                  <rect
                    x={x(n.column)}
                    y={n.y}
                    width={NODE}
                    height={n.h}
                    rx={2}
                    fill={n.color}
                    stroke="transparent"
                    strokeWidth={2}
                  />
                  {n.h >= 9 && (
                    <text
                      x={tx}
                      y={n.y + Math.min(n.h / 2, 12)}
                      dy="0.35em"
                      textAnchor={last ? "end" : "start"}
                      className="fill-foreground font-mono"
                    >
                      {truncate(pageName(n.key), 26)}
                      <tspan className="fill-muted-foreground font-sans">
                        {" "}
                        {number.format(n.value)}
                      </tspan>
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
        </div>
      )}
    </div>
  )
}

const truncate = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1)}…` : text
