import { cn } from "@/lib/utils"

/** One step of the funnel. */
export interface FunnelStep {
  key: string
  label: string
  value: number
}

/** The texts of the funnel chart. */
export interface FunnelChartLabels {
  /** Conversion from the previous step: `{share}`. */
  fromPrevious: string
  /** Share of the first step: `{share}`. */
  ofFirst: string
  /** Lost since the previous step: `{value}`. */
  dropped: string
}

export const FUNNEL_CHART_LABELS: FunnelChartLabels = {
  fromPrevious: "{share} from previous",
  ofFirst: "{share} of total",
  dropped: "−{value}",
}

const percentFormat = (locale: string) =>
  new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
    maximumFractionDigits: 1,
  })

/**
 * A conversion funnel as stacked horizontal bars: each step's bar sized against the first step,
 * with its count, its share of the first step and the conversion and drop-off from the step
 * before. An ordered list of plain text, so it reads without the bars. Renders on the server.
 */
export function FunnelChart({
  steps,
  color = "var(--chart-1)",
  formatValue: formatValueProp,
  locale = "en-US",
  labels: custom,
  className,
}: {
  /** In funnel order, widest first. */
  steps: FunnelStep[]
  /** A CSS colour for the bars. */
  color?: string
  formatValue?: (value: number) => string
  /** Formats numbers and shares when no formatter is given. */
  locale?: string
  labels?: Partial<FunnelChartLabels>
  className?: string
}) {
  const labels = { ...FUNNEL_CHART_LABELS, ...custom }
  const formatValue =
    formatValueProp ??
    ((value: number) => value.toLocaleString(locale ?? "en-US"))
  const percent = percentFormat(locale)
  const top = steps[0]?.value || 1
  return (
    <ol
      data-slot="funnel-chart"
      className={cn("flex flex-col gap-3", className)}
    >
      {steps.map((step, i) => {
        const prev = steps[i - 1]
        const share = step.value / top
        return (
          <li key={step.key} className="flex flex-col gap-1">
            <div className="flex items-baseline gap-2 text-sm">
              <span className="min-w-0 flex-1 truncate">{step.label}</span>
              <span className="font-medium tabular-nums">
                {formatValue(step.value)}
              </span>
              <span className="w-14 text-right text-xs text-muted-foreground tabular-nums">
                <span aria-hidden>{i === 0 ? "" : percent.format(share)}</span>
                <span className="sr-only">
                  {i === 0
                    ? ""
                    : labels.ofFirst.replace("{share}", percent.format(share))}
                </span>
              </span>
            </div>
            <div className="h-6 w-full rounded-md bg-muted">
              <div
                className="h-full rounded-md"
                style={{
                  width: `${Math.max(0.5, share * 100)}%`,
                  background: color,
                }}
              />
            </div>
            {prev && (
              <div className="flex gap-3 text-xs text-muted-foreground tabular-nums">
                <span>
                  {labels.fromPrevious.replace(
                    "{share}",
                    percent.format(prev.value ? step.value / prev.value : 0)
                  )}
                </span>
                <span>
                  {labels.dropped.replace(
                    "{value}",
                    formatValue(Math.max(0, prev.value - step.value))
                  )}
                </span>
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
