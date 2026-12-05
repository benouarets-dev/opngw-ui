"use client"

import * as React from "react"

import {
  type SectionBaseProps,
  SectionHeading,
  type SectionImage,
  SectionMedia,
  SectionShell,
  type SectionTone,
  useSectionId,
} from "@/components/opngw/section-shared"
import { cn } from "@/lib/utils"

const LG_COLS: Record<number, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
}

/** The layout of the stats section. */
export type SectionStatsVariant =
  "row" | "cards" | "split" | "dividers" | "inverted"

/** One figure. */
export interface SectionStat {
  value: string
  label: string
  description?: string
}

/** The props of the stats section. */
export interface SectionStatsProps extends SectionBaseProps {
  variant?: SectionStatsVariant
  eyebrow?: string
  title?: string
  description?: string
  stats: SectionStat[]
  /** The image beside the figures (`split`). */
  image?: SectionImage
}

/**
 * Key figures: a plain row, cards with a chart-colour accent, a split layout with an image, a row
 * with dividers, or white on the foreground colour.
 */
export function SectionStats({
  id,
  variant = "row",
  eyebrow,
  title,
  description,
  stats,
  image,
  className,
}: SectionStatsProps) {
  const headingId = useSectionId("stats", id)
  const tone: SectionTone = variant === "inverted" ? "inverted" : "default"
  const list = (
    <dl
      className={cn(
        "grid gap-8",
        variant === "split"
          ? "grid-cols-2"
          : cn("grid-cols-2", LG_COLS[Math.min(stats.length, 4)]),
        variant === "dividers" &&
          "gap-0 divide-y rounded-2xl border sm:grid-cols-2 sm:divide-y-0 lg:divide-x",
        variant === "cards" && "gap-4"
      )}
    >
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className={cn(
            "flex flex-col-reverse gap-1",
            variant === "cards" &&
              "rounded-2xl border [border-top-width:3px] bg-card p-6 shadow-xs",
            variant === "dividers" && "p-6 sm:p-8",
            (variant === "row" || variant === "inverted") &&
              "items-center text-center"
          )}
          style={
            variant === "cards"
              ? { borderTopColor: `var(--chart-${(index % 5) + 1})` }
              : undefined
          }
        >
          <dt
            className={cn(
              "text-sm",
              variant === "inverted" ? "opacity-70" : "text-muted-foreground"
            )}
          >
            {stat.label}
            {stat.description && (
              <span className="mt-1 block text-xs opacity-80">
                {stat.description}
              </span>
            )}
          </dt>
          <dd className="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  )
  return (
    <SectionShell
      id={id}
      tone={tone}
      labelledBy={title ? headingId : undefined}
      className={className}
    >
      {variant === "split" ? (
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-10">
            <SectionHeading
              id={headingId}
              eyebrow={eyebrow}
              title={title}
              description={description}
              align="start"
            />
            {list}
          </div>
          <SectionMedia image={image} ratio="4/3" />
        </div>
      ) : (
        <div className="flex flex-col gap-12">
          <SectionHeading
            id={headingId}
            eyebrow={eyebrow}
            title={title}
            description={description}
          />
          {list}
        </div>
      )}
    </SectionShell>
  )
}
