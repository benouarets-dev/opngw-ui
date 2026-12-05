"use client"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

/** One part of the distribution. */
export interface DistributionSegment {
  key: string
  label: string
  value: number
  /**
   * A CSS colour; defaults to `var(--chart-1)` … `var(--chart-5)` in order (never cycled). With
   * more than five segments the fifth and the rest are folded into one grey "Other".
   */
  color?: string
}

/** The texts of a distribution bar. */
export interface DistributionBarLabels {
  empty: string
  /** The segment that folds everything past the fourth when there are more than five. */
  other: string
  /** Accessible summary: `{label}`, `{segments}` (each "label share"). */
  summary: string
}

export const DISTRIBUTION_BAR_LABELS: DistributionBarLabels = {
  empty: "No data",
  other: "Other",
  summary: "{label}: {segments}",
}

const percentFormat = (locale: string) =>
  new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
    maximumFractionDigits: 1,
  })

/**
 * A single stacked bar of 100 %: each part's share as a segment with a 2px gap between parts, a
 * tooltip per segment and a legend with share and value underneath (status codes, plan mix, disk
 * usage by kind). Colours follow the order of `segments`, so keep it fixed.
 */
export function DistributionBar({
  segments,
  label = "Distribution",
  formatValue: formatValueProp,
  locale = "en-US",
  legend = true,
  size = "md",
  labels: custom,
  className,
}: {
  segments: DistributionSegment[]
  /** What is split, for the accessible summary. */
  label?: string
  formatValue?: (value: number) => string
  /** Formats numbers and shares when no formatter is given. */
  locale?: string
  legend?: boolean
  size?: "sm" | "md" | "lg"
  labels?: Partial<DistributionBarLabels>
  className?: string
}) {
  const labels = { ...DISTRIBUTION_BAR_LABELS, ...custom }
  const formatValue =
    formatValueProp ??
    ((value: number) => value.toLocaleString(locale ?? "en-US"))
  const percent = percentFormat(locale)
  const sum = segments.reduce((s, d) => s + d.value, 0)
  const folded: DistributionSegment[] =
    segments.length > 5
      ? [
          ...segments.slice(0, 4),
          {
            key: "__other",
            label: labels.other,
            value: segments.slice(4).reduce((s, d) => s + d.value, 0),
            color: "var(--muted-foreground)",
          },
        ]
      : segments
  const parts = folded.map((s, i) => ({
    ...s,
    fill:
      s.color ?? (i < 5 ? `var(--chart-${i + 1})` : "var(--muted-foreground)"),
    share: sum ? s.value / sum : 0,
  }))
  const summary = labels.summary
    .replace("{label}", label)
    .replace(
      "{segments}",
      parts.map((p) => `${p.label} ${percent.format(p.share)}`).join(", ")
    )
  return (
    <div
      data-slot="distribution-bar"
      className={cn("flex flex-col gap-3", className)}
    >
      {sum === 0 ? (
        <div
          className={cn(
            "w-full rounded-full bg-muted",
            size === "sm" ? "h-1.5" : size === "md" ? "h-2.5" : "h-4"
          )}
          role="img"
          aria-label={`${label}: ${labels.empty}`}
        />
      ) : (
        <div
          role="img"
          aria-label={summary}
          className={cn(
            "flex w-full gap-0.5",
            size === "sm" ? "h-1.5" : size === "md" ? "h-2.5" : "h-4"
          )}
        >
          {parts
            .filter((p) => p.value > 0)
            .map((p) => (
              <Tooltip key={p.key}>
                <TooltipTrigger
                  render={
                    <span
                      className="h-full min-w-1 rounded-[3px] first:rounded-l-full last:rounded-r-full"
                      style={{ flexGrow: p.value, background: p.fill }}
                    />
                  }
                />
                <TooltipContent>
                  {p.label}: {formatValue(p.value)} ({percent.format(p.share)})
                </TooltipContent>
              </Tooltip>
            ))}
        </div>
      )}
      {legend && sum === 0 && (
        <p className="text-xs text-muted-foreground">{labels.empty}</p>
      )}
      {legend && sum > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {parts.map((p) => (
            <li key={p.key} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-[2px]"
                style={{ background: p.fill }}
              />
              <span>{p.label}</span>
              <span className="text-muted-foreground tabular-nums">
                {percent.format(p.share)} · {formatValue(p.value)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
