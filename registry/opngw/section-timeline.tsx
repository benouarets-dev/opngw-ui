"use client"

import { CheckIcon } from "lucide-react"
import * as React from "react"

import {
  IconTile,
  SECTION_EYEBROW_TEXT,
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
  /**
   * The state of a roadmap item. It changes the dot and adds a visible label (never colour
   * alone); the `current` item is marked with `aria-current="step"`.
   */
  status?: SectionTimelineStatus
}

/** The state of a timeline item. */
export type SectionTimelineStatus = "done" | "current" | "planned"

/** The UI texts of the timeline section. */
export interface SectionTimelineLabels {
  done: string
  current: string
  planned: string
}

export const SECTION_TIMELINE_LABELS: SectionTimelineLabels = {
  done: "Done",
  current: "In progress",
  planned: "Planned",
}

/** The dot on the line: filled with a check (done), a ring (current), hollow and dashed (planned). */
function StatusDot({
  status,
  className,
}: {
  status?: SectionTimelineStatus
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full ring-4 ring-background",
        !status && "size-3 bg-foreground",
        status === "done" && "size-4 bg-foreground text-background",
        status === "current" &&
          "size-4 border-2 border-foreground bg-background after:size-1.5 after:rounded-full after:bg-foreground",
        status === "planned" &&
          "size-4 border-2 border-dashed border-muted-foreground bg-background",
        className
      )}
    >
      {status === "done" && (
        <CheckIcon className="size-[75%]" strokeWidth={3} />
      )}
    </span>
  )
}

/** The visible text label of a status, with the same mark as its dot. */
function StatusLabel({
  status,
  labels,
}: {
  status?: SectionTimelineStatus
  labels: SectionTimelineLabels
}) {
  if (!status) return null
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
        status === "planned" ? "text-muted-foreground" : "text-foreground",
        status === "current" && "border-foreground"
      )}
    >
      <StatusDot status={status} className="size-3 ring-0 after:size-1" />
      {labels[status]}
    </span>
  )
}

/** The props of the timeline section. */
export interface SectionTimelineProps extends SectionBaseProps {
  variant?: SectionTimelineVariant
  eyebrow?: string
  title?: string
  description?: string
  items: SectionTimelineItem[]
  labels?: Partial<SectionTimelineLabels>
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
  labels: custom,
  className,
}: SectionTimelineProps) {
  const labels = { ...SECTION_TIMELINE_LABELS, ...custom }
  const headingId = useSectionId("timeline", id)
  const meta = (item: SectionTimelineItem, dateClass: string, end?: boolean) =>
    item.date || item.status ? (
      <div
        className={cn(
          "flex flex-wrap items-center gap-x-3 gap-y-1",
          end && "md:justify-end"
        )}
      >
        {item.date && <p className={dateClass}>{item.date}</p>}
        <StatusLabel status={item.status} labels={labels} />
      </div>
    ) : null
  const current = (item: SectionTimelineItem) =>
    item.status === "current" ? ("step" as const) : undefined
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
            {items.map((item) => (
              <li
                key={item.title}
                aria-current={current(item)}
                className="relative flex flex-col gap-1"
              >
                <span className="absolute top-1 -left-8 flex w-0 justify-center">
                  <StatusDot status={item.status} />
                </span>
                {meta(item, "text-sm font-medium text-muted-foreground")}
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
                aria-current={current(item)}
                className={cn(
                  "relative grid pl-10 md:grid-cols-2 md:pl-0",
                  index % 2 === 1 && "md:[&>div]:col-start-2"
                )}
              >
                <span className="absolute top-1 left-3 flex w-0 justify-center md:left-1/2">
                  <StatusDot status={item.status} />
                </span>
                <div
                  className={cn(
                    "flex flex-col gap-1 rounded-2xl border bg-card p-5 shadow-xs",
                    index % 2 === 0 ? "md:mr-10 md:text-right" : "md:ml-10"
                  )}
                >
                  {meta(
                    item,
                    cn("text-sm font-medium", SECTION_EYEBROW_TEXT),
                    index % 2 === 0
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
            {items.map((item) => (
              <li
                key={item.title}
                aria-current={current(item)}
                className="flex flex-col gap-3"
              >
                <IconTile name={item.icon ?? "check"} />
                {meta(
                  item,
                  "text-xs font-medium tracking-wide text-muted-foreground uppercase"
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
          <ol className="flex snap-x gap-6 overflow-x-auto pt-3 pb-4">
            {items.map((item) => (
              <li
                key={item.title}
                aria-current={current(item)}
                className="relative flex w-60 shrink-0 snap-start flex-col gap-2 border-t-2 pt-6"
              >
                <span className="absolute -top-px left-0 flex h-0 items-center">
                  <StatusDot status={item.status} />
                </span>
                {meta(item, "text-sm font-semibold")}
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
                aria-current={current(item)}
                className="flex flex-col gap-3 rounded-2xl border bg-card p-6 shadow-xs"
              >
                <span
                  aria-hidden
                  className="text-5xl font-semibold tracking-tighter text-muted-foreground tabular-nums"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <StatusLabel status={item.status} labels={labels} />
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
