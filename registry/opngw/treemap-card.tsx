"use client"

import { Treemap } from "recharts"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
} from "@/components/ui/chart"
import { cn } from "@/lib/utils"

/** One rectangle of the treemap. */
export interface TreemapItem {
  key: string
  label: string
  value: number
  /** A CSS colour; defaults to the card's `color`. */
  color?: string
}

/** The texts of a treemap card. */
export interface TreemapCardLabels {
  empty: string
  /** Accessible summary: `{title}`, `{total}`, `{items}` (each "label value"). */
  summary: string
}

export const TREEMAP_CARD_LABELS: TreemapCardLabels = {
  empty: "No data",
  summary: "{title}: {total} in total. {items}",
}

const percent = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
})

/** Props recharts passes to the content renderer of each rectangle. */
interface CellProps {
  x?: number
  y?: number
  width?: number
  height?: number
  depth?: number
  name?: string
  value?: number
  fill?: string
  shade?: number
}

/** One rectangle with its name and value where it has room. */
function TreemapCell({
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  depth,
  name,
  value,
  fill,
  shade,
  format,
}: CellProps & { format: (value: number) => string }) {
  if (depth === 0) return <g />
  const roomy = width > 64 && height > 36
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={4}
        fill={fill}
        fillOpacity={shade}
        stroke="var(--card)"
        strokeWidth={2}
      />
      {roomy && (
        <>
          <text
            x={x + 8}
            y={y + 18}
            className="fill-foreground text-xs font-medium"
          >
            {name}
          </text>
          <text
            x={x + 8}
            y={y + 33}
            className="fill-foreground text-xs tabular-nums opacity-80"
          >
            {value !== undefined ? format(value) : ""}
          </text>
        </>
      )}
    </g>
  )
}

/**
 * A card with a treemap: each item a rectangle sized by its value (storage by bucket, cost by
 * service), labelled with name and value where the rectangle has room, with a tooltip of value
 * and share. One hue, shaded by size, since the area already carries the magnitude; rectangles
 * are separated by a 2px gap of the card colour.
 */
export function TreemapCard({
  title,
  description,
  action,
  footer,
  data,
  color = "var(--chart-1)",
  formatValue = (value) => value.toLocaleString("en"),
  labels: custom,
  className,
  chartClassName,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  data: TreemapItem[]
  /** The hue of the rectangles. */
  color?: string
  formatValue?: (value: number) => string
  labels?: Partial<TreemapCardLabels>
  className?: string
  /** Size of the chart; defaults to a 16rem high, full-width area. */
  chartClassName?: string
}) {
  const labels = { ...TREEMAP_CARD_LABELS, ...custom }
  const total = data.reduce((s, d) => s + d.value, 0)
  const max = Math.max(1, ...data.map((d) => d.value))
  const nodes = data
    .filter((d) => d.value > 0)
    .map((d) => ({
      name: d.label,
      value: d.value,
      fill: d.color ?? color,
      shade: 0.25 + 0.4 * (d.value / max),
    }))
  const config = { value: { label: title, color } } satisfies ChartConfig
  const summary = labels.summary
    .replace("{title}", title)
    .replace("{total}", formatValue(total))
    .replace(
      "{items}",
      data.map((d) => `${d.label} ${formatValue(d.value)}`).join(", ")
    )
  return (
    <Card data-slot="treemap-card" className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>
        {nodes.length === 0 ? (
          <div
            className={cn(
              "flex h-64 w-full items-center justify-center text-sm text-muted-foreground",
              chartClassName
            )}
          >
            {labels.empty}
          </div>
        ) : (
          <div role="img" aria-label={summary}>
            <ChartContainer
              config={config}
              className={cn("aspect-auto h-64 w-full", chartClassName)}
            >
              <Treemap
                data={nodes}
                dataKey="value"
                nameKey="name"
                aspectRatio={4 / 3}
                isAnimationActive={false}
                content={(node) => (
                  <TreemapCell {...(node as CellProps)} format={formatValue} />
                )}
              >
                <ChartTooltip
                  cursor={false}
                  content={({ active, payload }) => {
                    const item = payload?.[0]
                    if (!active || !item) return null
                    const node = item.payload as { name: string; value: number }
                    return (
                      <div className="grid min-w-32 gap-1 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">
                        <span className="font-medium">{node.name}</span>
                        <span className="flex justify-between gap-4 tabular-nums">
                          <span className="font-mono">
                            {formatValue(node.value)}
                          </span>
                          <span className="text-muted-foreground">
                            {percent.format(total ? node.value / total : 0)}
                          </span>
                        </span>
                      </div>
                    )
                  }}
                />
              </Treemap>
            </ChartContainer>
          </div>
        )}
      </CardContent>
      {footer && (
        <CardFooter className="text-sm text-muted-foreground">
          {footer}
        </CardFooter>
      )}
    </Card>
  )
}
