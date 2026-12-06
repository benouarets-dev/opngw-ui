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

// The column count of `dividers` follows the width of the section (container queries): one column
// in a very narrow container, two from @xs, all figures in one row from @3xl.
const DIVIDER_COLS: Record<number, string> = {
  1: "@3xl:grid-cols-1",
  2: "@3xl:grid-cols-2",
  3: "@3xl:grid-cols-3",
  4: "@3xl:grid-cols-4",
}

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
 * Key figures: a plain row, cards, a split layout with an image, a row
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
  const dividers = variant === "dividers"
  const grid = (
    <dl
      className={cn(
        "grid gap-8",
        dividers
          ? cn(
              "grid-cols-1 gap-0 @xs:grid-cols-2",
              DIVIDER_COLS[Math.min(stats.length, 4)]
            )
          : variant === "split"
            ? "grid-cols-2"
            : cn("grid-cols-2", LG_COLS[Math.min(stats.length, 4)]),
        variant === "cards" && "gap-4"
      )}
    >
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={cn(
            "@container flex min-w-0 flex-col-reverse gap-1",
            variant === "cards" && "rounded-2xl border bg-card p-6 shadow-xs",
            // Every cell draws a line on its right and bottom edge; the frame clips the lines that
            // fall on its own edge, so the dividers are right at any column count.
            dividers &&
              "p-6 shadow-[1px_0_0_0_var(--border),0_1px_0_0_var(--border)] sm:p-8 @xs:[&:last-child:nth-child(odd)]:col-span-2 @3xl:[&:last-child:nth-child(odd)]:col-span-1",
            (variant === "row" || variant === "inverted") &&
              "items-center text-center"
          )}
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
          <dd className="text-2xl font-semibold tracking-tight tabular-nums @[9rem]:text-3xl @[13rem]:text-4xl">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  )
  const list = dividers ? (
    <div className="@container">
      <div className="overflow-hidden rounded-2xl border">{grid}</div>
    </div>
  ) : (
    grid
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
