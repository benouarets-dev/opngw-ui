"use client"

import {
  FlagIcon,
  MegaphoneIcon,
  MessageSquareIcon,
  PlusIcon,
  RocketIcon,
  Trash2Icon,
  TriangleAlertIcon,
} from "lucide-react"
import * as React from "react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts"

import { ChartCard, ChartLegend } from "@/components/opngw/chart-card"
import {
  compactNumber,
  fill,
  seriesColor,
  type ChartSeries,
} from "@/components/opngw/chart-kit"
import { Button } from "@/components/ui/button"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** What an annotation marks; picks its icon. */
export type AnnotationTone = "note" | "release" | "incident" | "campaign"

/** A note on a time chart: a marker at one x or a range from `x` to `x2`. */
export interface ChartAnnotation {
  id: string
  kind: "marker" | "range"
  /** The x value (the same type as the chart's x data, e.g. `YYYY-MM-DD`). */
  x: string | number
  /** End of a range. */
  x2?: string | number
  title: string
  note?: string
  tone?: AnnotationTone
}

/** The texts of the annotations. */
export interface ChartAnnotationsLabels {
  annotations: string
  add: string
  cancel: string
  save: string
  remove: string
  marker: string
  range: string
  title: string
  note: string
  /** Hint while adding: pick the point or the start. */
  pickStart: string
  pickEnd: string
  tones: Record<AnnotationTone, string>
  /** Accessible summary: `{title}`, `{series}`, `{count}`, `{annotations}`. */
  summary: string
  empty: string
}

export const CHART_ANNOTATIONS_LABELS: ChartAnnotationsLabels = {
  annotations: "Annotations",
  add: "Add note",
  cancel: "Cancel",
  save: "Save",
  remove: "Remove annotation",
  marker: "Point",
  range: "Range",
  title: "Title",
  note: "Note",
  pickStart: "Click the chart where the note belongs.",
  pickEnd: "Click the chart where the range ends.",
  tones: {
    note: "Note",
    release: "Release",
    incident: "Incident",
    campaign: "Campaign",
  },
  summary:
    "{title}: {series} over {count} points with {annotations} annotations",
  empty: "No annotations yet",
}

const TONE_ICON: Record<AnnotationTone, React.ElementType> = {
  note: MessageSquareIcon,
  release: RocketIcon,
  incident: TriangleAlertIcon,
  campaign: MegaphoneIcon,
}

/** A numbered badge at the top of a marker or range (a recharts label). */
function Badge({
  viewBox,
  n,
  active,
  onClick,
}: {
  viewBox?: { x?: number; y?: number; width?: number }
  n: number
  active: boolean
  onClick?: () => void
}) {
  const x = (viewBox?.x ?? 0) + (viewBox?.width ?? 0) / 2
  const y = (viewBox?.y ?? 0) + 2
  return (
    <g
      transform={`translate(${x},${y})`}
      onClick={onClick}
      className={cn(onClick && "cursor-pointer")}
    >
      <circle
        r={8}
        className={active ? "fill-foreground" : "fill-background"}
        stroke="var(--foreground)"
        strokeWidth={1.5}
      />
      <text
        textAnchor="middle"
        dy="0.35em"
        fontSize={10}
        fontWeight={600}
        className={active ? "fill-background" : "fill-foreground"}
      >
        {n}
      </text>
    </g>
  )
}

/**
 * The recharts layers of annotations, to place inside any cartesian chart with a categorical or
 * time x axis: a dashed reference line per marker and a shaded area per range, each with a
 * numbered badge. Neutral ink, so they never read as a series. Returns an array of elements:
 * `<LineChart>{…}{annotationLayers(annotations)}</LineChart>`.
 */
export function annotationLayers(
  annotations: ChartAnnotation[],
  {
    active,
    onSelect,
  }: { active?: string | null; onSelect?: (id: string) => void } = {}
) {
  return annotations.map((a, i) => {
    const isActive = active === a.id
    const label = (props: {
      viewBox?: { x?: number; y?: number; width?: number }
    }) => (
      <Badge
        viewBox={props.viewBox}
        n={i + 1}
        active={isActive}
        onClick={onSelect ? () => onSelect(a.id) : undefined}
      />
    )
    return a.kind === "range" && a.x2 !== undefined ? (
      <ReferenceArea
        key={a.id}
        x1={a.x}
        x2={a.x2}
        fill="var(--foreground)"
        fillOpacity={isActive ? 0.12 : 0.06}
        stroke="var(--foreground)"
        strokeOpacity={isActive ? 0.5 : 0.15}
        strokeDasharray="3 3"
        label={label}
        ifOverflow="extendDomain"
      />
    ) : (
      <ReferenceLine
        key={a.id}
        x={a.x}
        stroke="var(--foreground)"
        strokeOpacity={isActive ? 0.9 : 0.45}
        strokeDasharray="4 3"
        strokeWidth={isActive ? 1.5 : 1}
        label={label}
      />
    )
  })
}

/**
 * The list of annotations under a chart: number, icon and tone, title, when and the note;
 * hovering or focusing one highlights it on the chart. With `onRemove` each has a delete button.
 */
export function AnnotationList({
  annotations,
  active,
  onActiveChange,
  onRemove,
  formatX = String,
  labels: custom,
  className,
}: {
  annotations: ChartAnnotation[]
  active?: string | null
  onActiveChange?: (id: string | null) => void
  onRemove?: (id: string) => void
  formatX?: (x: string | number) => string
  labels?: Partial<ChartAnnotationsLabels>
  className?: string
}) {
  const labels = {
    ...CHART_ANNOTATIONS_LABELS,
    ...custom,
    tones: { ...CHART_ANNOTATIONS_LABELS.tones, ...custom?.tones },
  }
  if (annotations.length === 0)
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        {labels.empty}
      </p>
    )
  return (
    <ol
      aria-label={labels.annotations}
      className={cn("flex flex-col divide-y rounded-md border", className)}
    >
      {annotations.map((a, i) => {
        const Icon = TONE_ICON[a.tone ?? "note"]
        return (
          <li
            key={a.id}
            tabIndex={0}
            onPointerEnter={() => onActiveChange?.(a.id)}
            onPointerLeave={() => onActiveChange?.(null)}
            onFocus={() => onActiveChange?.(a.id)}
            onBlur={() => onActiveChange?.(null)}
            className={cn(
              "flex items-start gap-3 px-3 py-2 text-sm outline-none focus-visible:bg-muted/50",
              active === a.id && "bg-muted/50"
            )}
          >
            <span
              aria-hidden
              className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-foreground text-[10px] font-semibold"
            >
              {i + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex flex-wrap items-center gap-x-2">
                <span className="font-medium">{a.title}</span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Icon className="size-3" aria-hidden />
                  {labels.tones[a.tone ?? "note"]}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {formatX(a.x)}
                  {a.kind === "range" && a.x2 !== undefined
                    ? ` – ${formatX(a.x2)}`
                    : ""}
                </span>
              </div>
              {a.note && (
                <p className="text-xs text-pretty text-muted-foreground">
                  {a.note}
                </p>
              )}
            </div>
            {onRemove && (
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={`${labels.remove}: ${a.title}`}
                onClick={() => onRemove(a.id)}
              >
                <Trash2Icon />
              </Button>
            )}
          </li>
        )
      })}
    </ol>
  )
}

type Draft = {
  kind: "marker" | "range"
  x?: string | number
  x2?: string | number
  title: string
  note: string
  tone: AnnotationTone
}

/**
 * A time chart with annotations: one to five series as lines on one axis, release markers and
 * incident or campaign ranges with numbered badges, and the list of notes below. With
 * `onAnnotationsChange` it is editable: "Add note" lets you click a point (or the start and end
 * of a range) on the chart, then type a title and note; notes can be removed. "View as table"
 * shows the data.
 */
export function AnnotatedTimeChart({
  title,
  description,
  data,
  xKey,
  series,
  annotations: annotationsProp,
  defaultAnnotations = [],
  onAnnotationsChange,
  formatX: formatXProp,
  formatValue: formatValueProp,
  height = 260,
  showList = true,
  locale = "en-US",
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  data: Record<string, unknown>[]
  /** The key of the x values (dates as `YYYY-MM-DD`, labels or numbers). */
  xKey: string
  series: ChartSeries[]
  annotations?: ChartAnnotation[]
  defaultAnnotations?: ChartAnnotation[]
  /** Makes the chart editable; called with the new list. */
  onAnnotationsChange?: (annotations: ChartAnnotation[]) => void
  formatX?: (x: string | number) => string
  formatValue?: (value: number) => string
  height?: number
  showList?: boolean
  locale?: string
  labels?: Partial<ChartAnnotationsLabels>
  className?: string
}) {
  const labels = {
    ...CHART_ANNOTATIONS_LABELS,
    ...custom,
    tones: { ...CHART_ANNOTATIONS_LABELS.tones, ...custom?.tones },
  }
  const [own, setOwn] = React.useState(defaultAnnotations)
  const annotations = annotationsProp ?? own
  const commit = (next: ChartAnnotation[]) => {
    setOwn(next)
    onAnnotationsChange?.(next)
  }
  const [active, setActive] = React.useState<string | null>(null)
  const [draft, setDraft] = React.useState<Draft | null>(null)
  const id = React.useId()
  const dateFormat = new Intl.DateTimeFormat(locale ?? "en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
  const formatX =
    formatXProp ??
    ((x: string | number) =>
      typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x)
        ? dateFormat.format(Date.parse(`${x}T00:00:00Z`))
        : String(x))
  const number = new Intl.NumberFormat(locale ?? "en-US", {
    maximumFractionDigits: 1,
  })
  const formatValue = formatValueProp ?? ((v: number) => number.format(v))
  const short = compactNumber(locale)
  const colored = series.map((s, i) => ({
    ...s,
    color: s.color ?? seriesColor(i),
  }))
  const config = Object.fromEntries(
    colored.map((s) => [s.key, { label: s.label, color: s.color }])
  ) satisfies ChartConfig

  const onChartClick = (state: { activeLabel?: unknown } | null) => {
    if (!draft || state?.activeLabel === undefined) return
    const x = state.activeLabel as string | number
    if (draft.x === undefined) setDraft({ ...draft, x })
    else if (draft.kind === "range" && draft.x2 === undefined) {
      const ia = data.findIndex((d) => d[xKey] === draft.x)
      const ib = data.findIndex((d) => d[xKey] === x)
      setDraft(ib < ia ? { ...draft, x, x2: draft.x } : { ...draft, x2: x })
    }
  }
  const ready =
    draft &&
    draft.x !== undefined &&
    (draft.kind === "marker" || draft.x2 !== undefined) &&
    draft.title.trim()
  const preview: ChartAnnotation[] =
    draft && draft.x !== undefined
      ? [
          {
            id: "__draft",
            kind: draft.kind,
            x: draft.x,
            x2: draft.x2,
            title: draft.title,
          },
        ]
      : []

  const summary = fill(labels.summary, {
    title,
    series: colored.map((s) => s.label).join(", "),
    count: data.length,
    annotations: annotations.length,
  })
  const table = {
    columns: [
      { key: xKey, label: "", format: (v: unknown) => formatX(v as string) },
      ...colored.map((s) => ({
        key: s.key,
        label: s.label,
        numeric: true,
        format: (v: unknown) => formatValue(Number(v)),
      })),
    ],
    rows: data,
  }

  return (
    <ChartCard
      title={title}
      description={description}
      summary={summary}
      table={table}
      className={className}
      legend={
        <>
          {colored.length >= 2 && (
            <ChartLegend
              items={colored.map((s) => ({
                key: s.key,
                label: s.label,
                color: s.color,
                marker: "line" as const,
              }))}
            />
          )}
          {draft && (
            <div className="flex flex-col gap-2 rounded-md border border-dashed p-3">
              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="radiogroup"
                  aria-label={labels.annotations}
                  className="inline-flex h-7 items-center rounded-md border p-0.5 text-xs"
                >
                  {(["marker", "range"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={draft.kind === k}
                      onClick={() =>
                        setDraft({ ...draft, kind: k, x2: undefined })
                      }
                      className={cn(
                        "h-full rounded-sm px-2 text-muted-foreground",
                        draft.kind === k &&
                          "bg-muted font-medium text-foreground"
                      )}
                    >
                      {k === "marker" ? labels.marker : labels.range}
                    </button>
                  ))}
                </div>
                <select
                  aria-label={labels.tones.note}
                  value={draft.tone}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      tone: e.target.value as AnnotationTone,
                    })
                  }
                  className="h-7 rounded-md border bg-transparent px-2 text-xs"
                >
                  {(Object.keys(labels.tones) as AnnotationTone[]).map((t) => (
                    <option key={t} value={t}>
                      {labels.tones[t]}
                    </option>
                  ))}
                </select>
                <span
                  className="text-xs text-muted-foreground"
                  aria-live="polite"
                >
                  {draft.x === undefined
                    ? labels.pickStart
                    : draft.kind === "range" && draft.x2 === undefined
                      ? labels.pickEnd
                      : `${formatX(draft.x)}${draft.x2 !== undefined ? ` – ${formatX(draft.x2)}` : ""}`}
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input
                  aria-label={labels.title}
                  placeholder={labels.title}
                  value={draft.title}
                  onChange={(e) =>
                    setDraft({ ...draft, title: e.target.value })
                  }
                />
                <Textarea
                  aria-label={labels.note}
                  placeholder={labels.note}
                  rows={1}
                  className="min-h-8"
                  value={draft.note}
                  onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDraft(null)}
                >
                  {labels.cancel}
                </Button>
                <Button
                  size="sm"
                  disabled={!ready}
                  onClick={() => {
                    if (!draft || draft.x === undefined) return
                    commit([
                      ...annotations,
                      {
                        id: `${id}-${annotations.length + 1}-${String(draft.x)}`,
                        kind: draft.kind,
                        x: draft.x,
                        x2: draft.x2,
                        title: draft.title.trim(),
                        note: draft.note.trim() || undefined,
                        tone: draft.tone,
                      },
                    ])
                    setDraft(null)
                  }}
                >
                  <FlagIcon data-icon="inline-start" />
                  {labels.save}
                </Button>
              </div>
            </div>
          )}
        </>
      }
      action={
        onAnnotationsChange && !draft ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setDraft({ kind: "marker", title: "", note: "", tone: "note" })
            }
          >
            <PlusIcon data-icon="inline-start" />
            {labels.add}
          </Button>
        ) : undefined
      }
      footer={
        showList ? (
          <div className="w-full text-foreground">
            <AnnotationList
              annotations={annotations}
              active={active}
              onActiveChange={setActive}
              onRemove={
                onAnnotationsChange
                  ? (a) => commit(annotations.filter((x) => x.id !== a))
                  : undefined
              }
              formatX={formatX}
              labels={custom}
            />
          </div>
        ) : undefined
      }
    >
      <ChartContainer
        config={config}
        className={cn("aspect-auto w-full", draft && "cursor-crosshair")}
        style={{ height }}
      >
        <LineChart
          data={data}
          margin={{ left: 0, right: 12, top: 16 }}
          onClick={onChartClick}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey={xKey}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={32}
            tickFormatter={(v) => formatX(v)}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={(v: number) => short(v)}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                labelFormatter={(_, payload) =>
                  formatX(payload?.[0]?.payload?.[xKey] as string)
                }
                formatter={(v, name, item) => (
                  <span className="flex w-full items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <span
                        className="h-0.5 w-3"
                        style={{ background: item.color }}
                      />
                      {config[String(name)]?.label ?? name}
                    </span>
                    <span className="font-mono font-medium text-foreground tabular-nums">
                      {formatValue(Number(v))}
                    </span>
                  </span>
                )}
              />
            }
          />
          {annotationLayers([...annotations, ...preview], {
            active,
            onSelect: (a) => setActive((cur) => (cur === a ? null : a)),
          })}
          {colored.map((s) => (
            <Line
              key={s.key}
              dataKey={s.key}
              type="monotone"
              stroke={s.color}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ChartContainer>
    </ChartCard>
  )
}
