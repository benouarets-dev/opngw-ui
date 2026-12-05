import { cn } from "@/lib/utils"

/** An epic or initiative on the roadmap; dates are ISO days (`2026-12-01`). */
export interface RoadmapItem {
  id: string
  name: string
  /** The key or a short note under the name (`WEB-120`). */
  meta?: string
  href?: string
  start: string
  end: string
  /** Share done, 0 to 1. */
  progress?: number
  /** A Tailwind background class for the bar (`bg-violet-500`). */
  color?: string
  /** Child rows (e.g. the epic's stories), indented. */
  children?: RoadmapItem[]
}

/** The texts of the roadmap timeline. */
export interface RoadmapTimelineLabels {
  label: string
  items: string
  today: string
  progress: string
  span: string
}

export const ROADMAP_TIMELINE_LABELS: RoadmapTimelineLabels = {
  label: "Roadmap",
  items: "Work",
  today: "Today",
  progress: "{n} % done",
  span: "{start} to {end}",
}

const DAY = 86_400_000

function day(iso: string) {
  return Date.parse(`${iso}T00:00:00Z`)
}

/** The first of each month (or quarter) between `from` and `to`. */
function periods(from: number, to: number, unit: "month" | "quarter") {
  const result: { start: number; end: number; label: Date }[] = []
  const first = new Date(from)
  let year = first.getUTCFullYear()
  let month = first.getUTCMonth()
  if (unit === "quarter") month -= month % 3
  const step = unit === "quarter" ? 3 : 1
  for (;;) {
    const start = Date.UTC(year, month, 1)
    if (start >= to) break
    const end = Date.UTC(year, month + step, 1)
    result.push({ start, end, label: new Date(start) })
    month += step
    if (month > 11) {
      year += Math.floor(month / 12)
      month %= 12
    }
  }
  return result
}

/**
 * A Gantt-style roadmap: one row per epic (and optionally its children) with a bar from start
 * to end, filled by its progress, over a month or quarter grid with a line on today. The name
 * column stays in place while the timeline scrolls sideways. `locale` formats the headers.
 */
export function RoadmapTimeline({
  items,
  from,
  to,
  today,
  unit = "month",
  columnWidth = unit === "month" ? 120 : 200,
  locale = "en-US",
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  items: RoadmapItem[]
  /** First day shown; defaults to the earliest start. */
  from?: string
  /** Last day shown; defaults to the latest end. */
  to?: string
  /** ISO day of today; no marker without it (keeps server and client output the same). */
  today?: string
  unit?: "month" | "quarter"
  /** Width of one month or quarter in pixels. */
  columnWidth?: number
  locale?: string
  labels?: Partial<RoadmapTimelineLabels>
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...ROADMAP_TIMELINE_LABELS, ...custom }
  const all = items.flatMap((item) => [item, ...(item.children ?? [])])
  const min = from ? day(from) : Math.min(...all.map((item) => day(item.start)))
  const max =
    (to ? day(to) : Math.max(...all.map((item) => day(item.end)))) + DAY
  const columns = periods(min, max, unit)
  if (columns.length === 0) return null
  const origin = columns[0].start
  const end = columns[columns.length - 1].end
  const width = columns.length * columnWidth
  const x = (time: number) =>
    ((Math.min(Math.max(time, origin), end) - origin) / (end - origin)) * width
  const header = new Intl.DateTimeFormat(locale ?? "en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
  const short = new Intl.DateTimeFormat(locale ?? "en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
  const label = (time: Date) =>
    unit === "quarter"
      ? `Q${Math.floor(time.getUTCMonth() / 3) + 1} ${time.getUTCFullYear()}`
      : header.format(time)
  const todayX = today ? x(day(today)) : undefined
  const rows = items.flatMap((item) => [
    { item, child: false },
    ...(item.children ?? []).map((child) => ({
      item: { ...child, color: child.color ?? item.color },
      child: true,
    })),
  ])

  return (
    <div
      role="region"
      aria-label={labels.label}
      data-slot="roadmap-timeline"
      className={cn(
        "@container relative [scrollbar-width:thin] overflow-x-auto rounded-xl border bg-card",
        className
      )}
    >
      <div className="relative min-w-max">
        <div className="sticky top-0 z-20 flex border-b bg-card">
          <div className="sticky left-0 z-10 w-36 shrink-0 border-r bg-card px-3 py-2 text-xs font-medium text-muted-foreground @xl:w-56">
            {labels.items}
          </div>
          <div className="flex" style={{ width }}>
            {columns.map((column) => (
              <div
                key={column.start}
                className="shrink-0 border-r px-2 py-2 text-xs font-medium text-muted-foreground last:border-r-0"
                style={{ width: columnWidth }}
              >
                {label(column.label)}
              </div>
            ))}
          </div>
        </div>
        <ol>
          {rows.map(({ item, child }) => {
            const left = x(day(item.start))
            const right = x(day(item.end) + DAY)
            const progress = Math.round(
              Math.min(Math.max(item.progress ?? 0, 0), 1) * 100
            )
            const span = labels.span
              .replace("{start}", short.format(new Date(day(item.start))))
              .replace("{end}", short.format(new Date(day(item.end))))
            const name = item.href ? (
              <LinkAs href={item.href} className="truncate hover:underline">
                {item.name}
              </LinkAs>
            ) : (
              <span className="truncate">{item.name}</span>
            )
            return (
              <li
                key={item.id}
                className="group/row flex border-b last:border-b-0 hover:bg-muted/40"
              >
                <div
                  className={cn(
                    "sticky left-0 z-10 flex w-36 shrink-0 flex-col justify-center border-r bg-card px-3 py-2 group-hover/row:bg-muted @xl:w-56",
                    child && "pl-7"
                  )}
                >
                  <span
                    className={cn(
                      "flex min-w-0 items-center gap-2 text-sm",
                      !child && "font-medium"
                    )}
                  >
                    {!child && (
                      <span
                        aria-hidden
                        className={cn(
                          "size-2.5 shrink-0 rounded-sm",
                          item.color ?? "bg-primary"
                        )}
                      />
                    )}
                    {name}
                  </span>
                  {item.meta && (
                    <span className="truncate text-xs text-muted-foreground">
                      {item.meta}
                    </span>
                  )}
                </div>
                <div className="relative h-12" style={{ width }}>
                  {columns.map((column) => (
                    <span
                      key={column.start}
                      aria-hidden
                      className="absolute inset-y-0 border-r border-dashed border-border/60"
                      style={{ left: x(column.end) - 1 }}
                    />
                  ))}
                  <div
                    title={`${item.name}: ${span} · ${labels.progress.replace("{n}", String(progress))}`}
                    className={cn(
                      "absolute top-1/2 flex -translate-y-1/2 items-center overflow-hidden rounded-md",
                      child ? "h-4" : "h-6"
                    )}
                    style={{ left, width: Math.max(right - left, 6) }}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-0 opacity-30",
                        item.color ?? "bg-primary"
                      )}
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-y-0 left-0",
                        item.color ?? "bg-primary"
                      )}
                      style={{ width: `${progress}%` }}
                    />
                    {!child && right - left > 56 && (
                      <span className="relative px-2 text-[11px] font-medium text-white tabular-nums [text-shadow:0_1px_1px_rgb(0_0_0/0.35)]">
                        {progress} %
                      </span>
                    )}
                    <span className="sr-only">
                      {span}, {labels.progress.replace("{n}", String(progress))}
                    </span>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
        {todayX !== undefined && (
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 bottom-0 z-10 w-px bg-destructive"
            style={{ left: `calc(14rem + ${todayX}px)` }}
          >
            <span className="absolute top-1 -translate-x-1/2 rounded-sm bg-destructive px-1 text-[10px] font-medium text-white">
              {labels.today}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
