"use client"

import * as React from "react"

import {
  IconTile,
  type SectionBaseProps,
  SectionHeading,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import { cn } from "@/lib/utils"

/** The layout of the timeline section. */
export type SectionTimelineVariant =
  "vertical" | "alternating" | "steps" | "horizontal" | "numbered"

/** One milestone or step. */
export interface SectionTimelineItem {
  /** A date or phase label, e.g. "2024" or "Week 1". */
  date?: string
  title: string
  description?: string
  /** A name of `SECTION_ICONS` (`steps`). */
  icon?: string
}

/** The props of the timeline section. */
export interface SectionTimelineProps extends SectionBaseProps {
  variant?: SectionTimelineVariant
  eyebrow?: string
  title?: string
  description?: string
  items: SectionTimelineItem[]
}

/**
 * A history or a process: a vertical timeline, a timeline alternating left and right, icon steps,
 * a horizontal track, or large numbered steps. Rendered as an ordered list.
 */
export function SectionTimeline({
  id,
  variant = "vertical",
  eyebrow,
  title,
  description,
  items,
  className,
}: SectionTimelineProps) {
  const headingId = useSectionId("timeline", id)
  return (
    <SectionShell
      id={id}
      labelledBy={title ? headingId : undefined}
      width={variant === "vertical" ? "narrow" : "default"}
      className={className}
    >
      <div className="flex flex-col gap-12">
        <SectionHeading
          id={headingId}
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
        {variant === "vertical" && (
          <ol className="relative flex flex-col gap-10 border-l pl-8">
            {items.map((item, index) => (
              <li key={item.title} className="relative flex flex-col gap-1">
                <span
                  aria-hidden
                  className="absolute top-1.5 -left-[2.4rem] size-3 rounded-full ring-4 ring-background"
                  style={{ backgroundColor: `var(--chart-${(index % 5) + 1})` }}
                />
                {item.date && (
                  <p className="text-sm font-medium text-muted-foreground">
                    {item.date}
                  </p>
                )}
                <h3 className="font-semibold">{item.title}</h3>
                {item.description && (
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
        {variant === "alternating" && (
          <ol className="relative flex flex-col gap-10 before:absolute before:inset-y-0 before:left-3 before:w-px before:bg-border md:before:left-1/2">
            {items.map((item, index) => (
              <li
                key={item.title}
                className={cn(
                  "relative grid pl-10 md:grid-cols-2 md:pl-0",
                  index % 2 === 1 && "md:[&>div]:col-start-2"
                )}
              >
                <span
                  aria-hidden
                  className="absolute top-1.5 left-1.5 size-3 rounded-full ring-4 ring-background md:left-1/2 md:-translate-x-1/2"
                  style={{ backgroundColor: `var(--chart-${(index % 5) + 1})` }}
                />
                <div
                  className={cn(
                    "flex flex-col gap-1 rounded-2xl border bg-card p-5 shadow-xs",
                    index % 2 === 0 ? "md:mr-10 md:text-right" : "md:ml-10"
                  )}
                >
                  {item.date && (
                    <p className="text-sm font-medium text-[var(--chart-1)]">
                      {item.date}
                    </p>
                  )}
                  <h3 className="font-semibold">{item.title}</h3>
                  {item.description && (
                    <p className="text-sm text-muted-foreground">
                      {item.description}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
        {variant === "steps" && (
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, index) => (
              <li key={item.title} className="flex flex-col gap-3">
                <IconTile name={item.icon ?? "check"} color={(index % 5) + 1} />
                {item.date && (
                  <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {item.date}
                  </p>
                )}
                <h3 className="font-semibold">{item.title}</h3>
                {item.description && (
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
        {variant === "horizontal" && (
          <ol className="flex snap-x gap-6 overflow-x-auto pb-4">
            {items.map((item, index) => (
              <li
                key={item.title}
                className="relative flex w-60 shrink-0 snap-start flex-col gap-2 border-t-2 pt-6"
                style={{ borderTopColor: `var(--chart-${(index % 5) + 1})` }}
              >
                <span
                  aria-hidden
                  className="absolute -top-[7px] left-0 size-3 rounded-full ring-4 ring-background"
                  style={{ backgroundColor: `var(--chart-${(index % 5) + 1})` }}
                />
                {item.date && (
                  <p className="text-sm font-semibold">{item.date}</p>
                )}
                <h3 className="font-semibold">{item.title}</h3>
                {item.description && (
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
        {variant === "numbered" && (
          <ol className="grid gap-4 md:grid-cols-3">
            {items.map((item, index) => (
              <li
                key={item.title}
                className="flex flex-col gap-3 rounded-2xl border bg-card p-6 shadow-xs"
              >
                <span
                  aria-hidden
                  className="text-5xl font-semibold tracking-tighter tabular-nums"
                  style={{ color: `var(--chart-${(index % 5) + 1})` }}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                {item.description && (
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </SectionShell>
  )
}
