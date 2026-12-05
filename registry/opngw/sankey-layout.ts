// The layout of a simple column Sankey (no chart library), shared by sankey-chart and
// user-journey: nodes stacked per column by size, ribbons sorted so they do not cross inside a
// node, and the SVG path of a ribbon.

/** A node to lay out: its column and, optionally, a fixed size (else the larger of in and out). */
export interface SankeyNodeInput {
  key: string
  column: number
  value?: number
}

/** A flow between two node keys. */
export interface SankeyLinkInput {
  source: string
  target: string
  value: number
}

/** A placed node: `y` and `h` in drawing units. */
export interface SankeyNode {
  key: string
  column: number
  value: number
  /** Index in its column after sorting (0 = top). */
  index: number
  x: number
  y: number
  h: number
}

/** A placed ribbon: where it leaves the source (`sy`), enters the target (`ty`), its width. */
export interface SankeyLink {
  source: SankeyNode
  target: SankeyNode
  value: number
  sy: number
  ty: number
  w: number
}

/**
 * Lays out a column Sankey: per column the nodes are sorted (`compare`, by default largest first)
 * and stacked with `gap`, scaled so the fullest column fills `height`; columns spread across
 * `width`. Ribbons leave and enter in the order of their other end, so they do not cross at a node.
 */
export function layoutSankey({
  nodes: inputNodes,
  links: inputLinks,
  width = 1000,
  height = 400,
  nodeWidth = 10,
  gap = 10,
  columns: columnCount,
  compare = (a, b) => b.value - a.value,
  minHeight = 1.5,
}: {
  nodes: SankeyNodeInput[]
  links: SankeyLinkInput[]
  width?: number
  height?: number
  nodeWidth?: number
  gap?: number
  /** Number of columns to spread over; defaults to the highest column + 1. */
  columns?: number
  compare?: (a: SankeyNode, b: SankeyNode) => number
  minHeight?: number
}) {
  const inSum = new Map<string, number>()
  const outSum = new Map<string, number>()
  for (const l of inputLinks) {
    outSum.set(l.source, (outSum.get(l.source) ?? 0) + l.value)
    inSum.set(l.target, (inSum.get(l.target) ?? 0) + l.value)
  }
  const nodes = new Map<string, SankeyNode>()
  for (const n of inputNodes)
    nodes.set(n.key, {
      key: n.key,
      column: n.column,
      value: n.value ?? Math.max(inSum.get(n.key) ?? 0, outSum.get(n.key) ?? 0),
      index: 0,
      x: 0,
      y: 0,
      h: 0,
    })
  const count =
    columnCount ?? Math.max(0, ...inputNodes.map((n) => n.column)) + 1
  const cols = Array.from({ length: count }, (_, c) =>
    [...nodes.values()].filter((n) => n.column === c).sort(compare)
  )
  const used = cols.filter((c) => c.length > 0).length
  const most = Math.max(1, ...cols.map((c) => c.length))
  const fullest = Math.max(
    0,
    ...cols.map((c) => c.reduce((s, n) => s + n.value, 0))
  )
  const scale = fullest ? (height - gap * (most - 1)) / fullest : 0
  const x = (c: number) =>
    used > 1 ? (c * (width - nodeWidth)) / (Math.max(count, 2) - 1) : 0
  cols.forEach((col, c) => {
    let y = 0
    col.forEach((n, i) => {
      n.index = i
      n.x = x(c)
      n.h = Math.max(minHeight, n.value * scale)
      n.y = y
      y += n.h + gap
    })
  })
  const links: SankeyLink[] = []
  for (const l of inputLinks) {
    const source = nodes.get(l.source)
    const target = nodes.get(l.target)
    if (!source || !target) continue
    links.push({
      source,
      target,
      value: l.value,
      sy: 0,
      ty: 0,
      w: l.value * scale,
    })
  }
  const out = new Map<SankeyNode, number>()
  const into = new Map<SankeyNode, number>()
  links
    .sort((a, b) => a.target.y - b.target.y)
    .forEach((l) => {
      l.sy = l.source.y + (out.get(l.source) ?? 0)
      out.set(l.source, (out.get(l.source) ?? 0) + l.w)
    })
  links
    .sort((a, b) => a.source.y - b.source.y)
    .forEach((l) => {
      l.ty = l.target.y + (into.get(l.target) ?? 0)
      into.set(l.target, (into.get(l.target) ?? 0) + l.w)
    })
  return { nodes: [...nodes.values()], columns: cols, links, scale }
}

/** The SVG path of a ribbon from the right edge of its source to the left edge of its target. */
export function sankeyRibbon(
  l: Pick<SankeyLink, "sy" | "ty" | "w"> & {
    source: { x: number }
    target: { x: number }
  },
  nodeWidth = 10
) {
  const x0 = l.source.x + nodeWidth
  const x1 = l.target.x
  const xm = (x0 + x1) / 2
  return `M${x0} ${l.sy}C${xm} ${l.sy} ${xm} ${l.ty} ${x1} ${l.ty}L${x1} ${l.ty + l.w}C${xm} ${l.ty + l.w} ${xm} ${l.sy + l.w} ${x0} ${l.sy + l.w}Z`
}
