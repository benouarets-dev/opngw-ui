import { Sparkline, type SparklineTone } from "@/components/opngw/sparkline"
import { TrendBadge, type TrendDirection } from "@/components/opngw/trend-badge"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** The change of a stat card against the previous period. */
export interface StatTrend {
  /** The formatted change, e.g. "12 %". */
  value: React.ReactNode
  direction: TrendDirection
  /** The direction that counts as an improvement. */
  goodDirection?: "up" | "down" | "none"
}

/**
 * A KPI tile: label, a large value with optional unit, the trend against the previous period
 * (green or red by the good direction), a comparison hint and a sparkline of the period along the
 * bottom edge. `href` turns the whole card into a link to the detail view (`linkAs` for a
 * framework link). `loading` shows skeletons for the value and the sparkline. Renders on the
 * server.
 */
export function StatCard({
  label,
  value,
  unit,
  trend,
  hint,
  points,
  tone = "default",
  kind = "area",
  action,
  href,
  linkAs: LinkAs = "a",
  format,
  locale,
  loading = false,
  className,
}: {
  label: string
  value: React.ReactNode
  /** Smaller text after the value, e.g. "ms". */
  unit?: React.ReactNode
  trend?: StatTrend
  /** e.g. "vs. previous 24 hours". */
  hint?: React.ReactNode
  /** The period's values for the sparkline, oldest first. */
  points?: (number | null)[]
  tone?: SparklineTone
  kind?: "line" | "area"
  /** Top-right slot, e.g. an info tooltip or a menu. */
  action?: React.ReactNode
  href?: string
  linkAs?: React.ElementType<{
    href: string
    className?: string
    children?: React.ReactNode
  }>
  /** Formats the numbers in the sparkline's accessible summary. */
  format?: (value: number) => string
  /** Formats the sparkline's summary when no `format` is given. */
  locale?: string
  /** Show skeletons instead of the value, trend and sparkline while they load. */
  loading?: boolean
  className?: string
}) {
  const body = (
    <>
      <div className="flex items-start gap-2 px-4 pt-4">
        <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
          {label}
        </span>
        {action}
      </div>
      {loading ? (
        <div aria-busy className="flex flex-1 flex-col gap-2 px-4 pt-2 pb-4">
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-3 w-32" />
          <Skeleton className="mt-auto h-8 w-full" />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-baseline gap-x-2 px-4 pt-1">
            <span className="text-2xl font-semibold tabular-nums">
              {value}
              {unit && (
                <span className="ml-1 text-sm font-normal text-muted-foreground">
                  {unit}
                </span>
              )}
            </span>
            {trend && (
              <TrendBadge
                value={trend.value}
                direction={trend.direction}
                goodDirection={trend.goodDirection}
              />
            )}
          </div>
          <span className="min-h-4 px-4 pt-1 text-xs text-muted-foreground">
            {hint}
          </span>
          {points ? (
            <Sparkline
              values={points}
              label={label}
              kind={kind}
              tone={tone}
              format={format}
              locale={locale}
              showLast={false}
              className="mt-auto h-12 w-full"
            />
          ) : (
            <span className="pb-4" />
          )}
        </>
      )}
    </>
  )
  return (
    <Card
      data-slot="stat-card"
      className={cn("relative gap-0 overflow-hidden py-0", className)}
    >
      {href ? (
        <LinkAs
          href={href}
          className="flex flex-1 flex-col outline-none hover:bg-muted/40 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {body}
        </LinkAs>
      ) : (
        <div className="flex flex-1 flex-col">{body}</div>
      )}
    </Card>
  )
}
