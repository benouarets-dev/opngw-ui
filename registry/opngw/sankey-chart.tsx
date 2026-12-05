"use client"

import * as React from "react"

import {
  CHART_CARD_LABELS,
  ChartCard,
  ChartScroll,
  type ChartCardLabels,
} from "@/components/opngw/chart-card"
import {
  fill,
  numberFormat,
  OTHER_COLOR,
  seriesColor,
} from "@/components/opngw/chart-kit"
import {
  layoutSankey,
  sankeyRibbon,
  type SankeyLinkInput,
  type SankeyNode,
} from "@/components/opngw/sankey-layout"
import { cn } from "@/lib/utils"

/** A node of the Sankey: a stage value in a column (0 = left). */
export interface SankeyChartNode {
  key: string
  label: string
  column: number
  /** A CSS colour; by default the palette slot of its source group. */
  color?: string
}

/** The texts of the Sankey chart. */
export interface SankeyChartLabels extends Partial<ChartCardLabels> {
  from: string
  to: string
  value: string
  /** Node text: `{label}`, `{value}`. */
  node: string
  /** Ribbon text: `{from}`, `{to}`, `{value}`, `{share}`. */
  link: string
  /** Accessible summary: `{title}`, `{total}`, `{largest}`. */
  summary: string
}

export const SANKEY_CHART_LABELS: SankeyChartLabels = {
  from: "From",
  to: "To",
  value: "Value",
  node: "{label}: {value}",
  link: "{from} → {to}: {value} ({share} of {from})",
  summary: "{title}: {total} in total; largest flow {largest}",
}

const W = 1000
const NODE = 10

/**
 * A Sankey diagram of flows between stages (traffic source → landing page → outcome, budget →
 * department → cost type), laid out in columns with the same layout as the analytics user
 * journey (`sankey-layout`). Nodes of the first column take the palette in order (≤ 5) and
 * their ribbons keep that colour through the stages (`colorBy="source"`), or ribbons take the
 * colour of their target (`"target"`, e.g. outcomes). Hover or focus a node to light its flows;
 * `onSelect` makes nodes buttons (cross-filtering). The table lists every flow.
 */
export function SankeyChart({
  title,
  description,
  action,
  footer,
  nodes,
  links,
  colorBy = "source",
  height = 360,
  locale = "en-US",
  formatValue,
  onSelect,
  selected,
  bare,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  nodes: SankeyChartNode[]
  links: SankeyLinkInput[]
  colorBy?: "source" | "target"
  /** Height of the drawing in SVG units (the width is 1000). */
  height?: number
  locale?: string
  formatValue?: (value: number) => string
  onSelect?: (key: string) => void
  selected?: string | null
  bare?: boolean
  labels?: Partial<SankeyChartLabels>
  className?: string
}) {
  const labels = { ...SANKEY_CHART_LABELS, ...custom }
  const number = numberFormat(locale)
  const format = formatValue ?? ((v: number) => number.format(v))
  const [hover, setHover] = React.useState<string | null>(null)
  // Text in SVG units that renders at about 11px however wide the drawing is shown (it scales
  // with the viewBox), so labels stay readable on phones.
  const [fontSize, setFontSize] = React.useState(12)
  const measure = React.useCallback((svg: SVGSVGElement | null) => {
    if (!svg) return
    const observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width
      if (width) setFontSize(Math.max(12, Math.round((11 * W) / width)))
    })
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])
  const layout = layoutSankey({
    nodes,
    links,
    width: W,
    height,
    nodeWidth: NODE,
    gap: 12,
  })
  const byKey = new Map(nodes.map((n) => [n.key, n]))
  const lastColumn = Math.max(0, ...nodes.map((n) => n.column))
  // Colour of a node: explicit, else the palette by position in the first / last column, else
  // the colour of its largest inflow.
  const color = new Map<string, string>()
  const firstCol = colorBy === "source" ? 0 : lastColumn
  layout.columns[firstCol]?.forEach((n) =>
    color.set(n.key, byKey.get(n.key)?.color ?? seriesColor(n.index))
  )
  const order =
    colorBy === "source" ? layout.columns : [...layout.columns].reverse()
  for (const col of order)
    for (const n of col) {
      if (color.has(n.key)) continue
      const own = byKey.get(n.key)?.color
      if (own) {
        color.set(n.key, own)
        continue
      }
      const flows = layout.links.filter((l) =>
        colorBy === "source" ? l.target === n : l.source === n
      )
      const main = flows.sort((a, b) => b.value - a.value)[0]
      const other = main && (colorBy === "source" ? main.source : main.target)
      color.set(n.key, (other && color.get(other.key)) ?? OTHER_COLOR)
    }
  const ribbonColor = (l: (typeof layout.links)[number]) =>
    color.get(colorBy === "source" ? l.source.key : l.target.key) ?? OTHER_COLOR
  const outOf = new Map<string, number>()
  for (const l of layout.links)
    outOf.set(l.source.key, (outOf.get(l.source.key) ?? 0) + l.value)
  const label = (n: SankeyNode) => byKey.get(n.key)?.label ?? n.key
  const total = (layout.columns[0] ?? []).reduce((s, n) => s + n.value, 0)
  const largest = [...layout.links].sort((a, b) => b.value - a.value)[0]
  const linkText = (l: (typeof layout.links)[number]) =>
    fill(labels.link, {
      from: label(l.source),
      to: label(l.target),
      value: format(l.value),
      share: new Intl.NumberFormat(locale ?? "en-US", {
        style: "percent",
        maximumFractionDigits: 0,
      }).format(l.value / (outOf.get(l.source.key) || 1)),
    })
  const summary = fill(labels.summary, {
    title,
    total: format(total),
    largest: largest
      ? `${label(largest.source)} → ${label(largest.target)} ${format(largest.value)}`
      : "",
  })
  const focus = hover ?? selected ?? null
  const lit = (l: (typeof layout.links)[number]) =>
    focus === null || l.source.key === focus || l.target.key === focus
  return (
    <ChartCard
      title={title}
      description={description}
      action={action}
      footer={footer}
      summary={summary}
      bare={bare}
      labels={labels}
      className={className}
      empty={links.length === 0}
      table={{
        columns: [
          { key: "from", label: labels.from },
          { key: "to", label: labels.to },
          {
            key: "value",
            label: labels.value,
            numeric: true,
            format: (v) => format(Number(v)),
          },
        ],
        rows: layout.links.map((l) => ({
          from: label(l.source),
          to: label(l.target),
          value: l.value,
        })),
      }}
    >
      <ChartScroll
        minWidth="35rem"
        hint={labels.scrollHint ?? CHART_CARD_LABELS.scrollHint}
      >
        <svg
          ref={measure}
          viewBox={`0 0 ${W} ${height}`}
          className="h-auto w-full overflow-visible"
          style={{ fontSize }}
          onPointerLeave={() => setHover(null)}
        >
          <g>
            {layout.links.map((l) => (
              <path
                key={`${l.source.key}>${l.target.key}`}
                d={sankeyRibbon(l, NODE)}
                fill={ribbonColor(l)}
                fillOpacity={lit(l) ? (focus ? 0.45 : 0.25) : 0.06}
                className="transition-[fill-opacity]"
              >
                <title>{linkText(l)}</title>
              </path>
            ))}
          </g>
          {layout.nodes.map((n) => {
            const last = n.column === lastColumn
            const text = fill(labels.node, {
              label: label(n),
              value: format(n.value),
            })
            const clickable = !!onSelect
            return (
              <g
                key={n.key}
                role={clickable ? "button" : "img"}
                tabIndex={0}
                aria-label={text}
                aria-pressed={clickable ? selected === n.key : undefined}
                className={cn(
                  "outline-none focus-visible:[&>rect]:stroke-ring",
                  clickable && "cursor-pointer"
                )}
                onPointerEnter={() => setHover(n.key)}
                onFocus={() => setHover(n.key)}
                onBlur={() => setHover(null)}
                onClick={() => onSelect?.(n.key)}
                onKeyDown={(e) => {
                  if (clickable && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault()
                    onSelect?.(n.key)
                  }
                }}
              >
                <title>{text}</title>
                <rect
                  x={n.x}
                  y={n.y}
                  width={NODE}
                  height={n.h}
                  rx={2}
                  fill={color.get(n.key)}
                  stroke="transparent"
                  strokeWidth={2}
                />
                {n.h >= 10 && (
                  <text
                    x={last ? n.x - 6 : n.x + NODE + 6}
                    y={n.y + Math.min(n.h / 2, 12)}
                    dy="0.35em"
                    textAnchor={last ? "end" : "start"}
                    className="fill-foreground"
                  >
                    {label(n)}
                    <tspan className="fill-muted-foreground font-mono">
                      {" "}
                      {format(n.value)}
                    </tspan>
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </ChartScroll>
    </ChartCard>
  )
}
