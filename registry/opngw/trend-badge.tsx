import { ArrowDownRightIcon, ArrowUpRightIcon, MinusIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** Which way a figure moved against the previous period. */
export type TrendDirection = "up" | "down" | "flat"

/** The screen-reader texts of a trend badge. */
export interface TrendBadgeLabels {
  up: string
  down: string
  flat: string
  better: string
  worse: string
}

export const TREND_BADGE_LABELS: TrendBadgeLabels = {
  up: "Up",
  down: "Down",
  flat: "Unchanged",
  better: "better",
  worse: "worse",
}

/**
 * A change against a previous period: an arrow for the direction and the formatted change, green
 * when the move is good and red when it is bad. Whether up is good comes from `goodDirection`
 * (errors and latency are good going down). Screen readers hear the direction and the verdict, so
 * colour is never the only cue.
 */
export function TrendBadge({
  value,
  direction,
  goodDirection = "up",
  variant = "text",
  labels: custom,
  className,
}: {
  /** The formatted change, e.g. "12 %" or "+340". */
  value: React.ReactNode
  direction: TrendDirection
  /** The direction that counts as an improvement; `"none"` keeps the badge neutral. */
  goodDirection?: "up" | "down" | "none"
  /** `pill` puts the change on a tinted background. */
  variant?: "text" | "pill"
  labels?: Partial<TrendBadgeLabels>
  className?: string
}) {
  const labels = { ...TREND_BADGE_LABELS, ...custom }
  const verdict =
    direction === "flat" || goodDirection === "none"
      ? undefined
      : direction === goodDirection
        ? "better"
        : "worse"
  const Icon =
    direction === "up"
      ? ArrowUpRightIcon
      : direction === "down"
        ? ArrowDownRightIcon
        : MinusIcon
  return (
    <span
      data-slot="trend-badge"
      data-direction={direction}
      data-verdict={verdict}
      className={cn(
        "inline-flex items-center gap-0.5 text-xs font-medium tabular-nums",
        verdict === "better" && "text-success",
        verdict === "worse" && "text-destructive",
        !verdict && "text-muted-foreground",
        variant === "pill" && "rounded-full px-1.5 py-0.5",
        variant === "pill" && verdict === "better" && "bg-success/10",
        variant === "pill" && verdict === "worse" && "bg-destructive/10",
        variant === "pill" && !verdict && "bg-muted",
        className
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      <span className="sr-only">{labels[direction]} </span>
      {value}
      {verdict && <span className="sr-only">, {labels[verdict]}</span>}
    </span>
  )
}
