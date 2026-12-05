"use client"

import { ChevronLeftIcon, ChevronRightIcon, SparklesIcon } from "lucide-react"
import * as React from "react"

import { addDays, startOfDay } from "@/components/opngw/groupware-shared"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** A busy period of one person (VFREEBUSY). */
export interface FreeBusyPeriod {
  /** ISO instants. */
  start: string
  end: string
  status?: "busy" | "tentative" | "away"
}

/** What `onLookup` returns: busy periods per e-mail address. */
export type FreeBusyResult = Record<string, FreeBusyPeriod[]>

export interface FreeBusyLabels {
  title: string
  previous: string
  next: string
  suggestions: string
  noSuggestions: string
  loading: string
  busy: string
  tentative: string
  away: string
  proposed: string
  pick: string
}

export const FREE_BUSY_LABELS: FreeBusyLabels = {
  title: "Scheduling assistant",
  previous: "Previous day",
  next: "Next day",
  suggestions: "Suggested times",
  noSuggestions: "No time works for everyone on this day.",
  loading: "Looking up availability…",
  busy: "Busy",
  tentative: "Tentative",
  away: "Away",
  proposed: "Proposed time",
  pick: "Use {time}",
}

/** Free slots of `duration` minutes where nobody is busy, on a step grid within working hours. */
export function suggestSlots(
  busy: FreeBusyPeriod[][],
  day: Date,
  duration: number,
  {
    from = 8,
    to = 18,
    step = 30,
    limit = 6,
  }: { from?: number; to?: number; step?: number; limit?: number } = {}
) {
  const base = startOfDay(day).getTime()
  const out: Date[] = []
  for (
    let m = from * 60;
    m + duration <= to * 60 && out.length < limit;
    m += step
  ) {
    const s = base + m * 60_000
    const e = s + duration * 60_000
    const clash = busy.some((list) =>
      list.some(
        (p) => new Date(p.start).getTime() < e && new Date(p.end).getTime() > s
      )
    )
    if (!clash) out.push(new Date(s))
  }
  return out
}

/**
 * A scheduling assistant: one row per attendee with their busy times for a day (looked up
 * through `onLookup`, VFREEBUSY-style), the proposed meeting as a band, and suggested slots
 * where everyone is free. Click a row's free area or a suggestion to move the meeting.
 */
export function FreeBusy({
  attendees,
  start,
  duration,
  onPick,
  onLookup,
  hours = [7, 20],
  locale,
  labels: custom,
  className,
}: {
  /** E-mail addresses (the organizer first). */
  attendees: { email: string; name?: string }[]
  /** The proposed start. */
  start: Date
  /** Minutes. */
  duration: number
  onPick?: (start: Date) => void
  onLookup: (
    emails: string[],
    from: Date,
    to: Date
  ) => Promise<FreeBusyResult> | FreeBusyResult
  /** The hours shown. */
  hours?: [number, number]
  locale?: string
  labels?: Partial<FreeBusyLabels>
  className?: string
}) {
  const labels = { ...FREE_BUSY_LABELS, ...custom }
  const [day, setDay] = React.useState(() => startOfDay(start))
  const [data, setData] = React.useState<{
    key: string
    result: FreeBusyResult
  }>()
  const requested = React.useRef("")
  const emails = attendees.map((a) => a.email)
  const key = `${emails.join(",")}|${day.toISOString()}`
  const [h0, h1] = hours
  const span = (h1 - h0) * 60
  const pct = (d: Date) =>
    Math.max(
      0,
      Math.min(
        100,
        (((d.getTime() - day.getTime()) / 60_000 - h0 * 60) / span) * 100
      )
    )

  // Looks up availability when the people or the day change (in a ref callback, no effect).
  const load = (node: HTMLDivElement | null) => {
    if (!node || requested.current === key) return
    requested.current = key
    Promise.resolve(onLookup(emails, day, addDays(day, 1))).then((result) => {
      if (requested.current === key) setData({ key, result })
    })
  }
  const result = data?.key === key ? data.result : undefined
  const slots = result
    ? suggestSlots(
        emails.map((e) => result[e] ?? []),
        day,
        duration
      )
    : []
  const time = (d: Date) =>
    new Intl.DateTimeFormat(locale ?? "en-US", {
      hour: "numeric",
      minute: "2-digit",
    }).format(d)
  const proposedStart =
    startOfDay(start).getTime() === day.getTime() ? start : undefined

  return (
    <section
      ref={load}
      aria-label={labels.title}
      className={cn("flex flex-col gap-3 text-sm", className)}
    >
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={labels.previous}
          onClick={() => setDay(addDays(day, -1))}
        >
          <ChevronLeftIcon />
        </Button>
        <span className="font-medium">
          {new Intl.DateTimeFormat(locale ?? "en-US", {
            dateStyle: "full",
          }).format(day)}
        </span>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={labels.next}
          onClick={() => setDay(addDays(day, 1))}
        >
          <ChevronRightIcon />
        </Button>
      </div>
      <div className="relative overflow-x-auto">
        <div className="min-w-[36rem]">
          <div className="ml-40 flex text-[10px] text-muted-foreground">
            {Array.from({ length: h1 - h0 }, (_, i) => (
              <span key={i} className="flex-1 border-l pl-0.5">
                {new Intl.DateTimeFormat(locale ?? "en-US", {
                  hour: "numeric",
                }).format(new Date(2026, 0, 1, h0 + i))}
              </span>
            ))}
          </div>
          <ul className="relative flex flex-col gap-1">
            {attendees.map((a) => (
              <li key={a.email} className="flex items-center gap-2">
                <span className="w-38 shrink-0 truncate" title={a.email}>
                  {a.name ?? a.email}
                </span>
                <div
                  className="relative h-7 flex-1 cursor-pointer rounded bg-muted/40 bg-[repeating-linear-gradient(to_right,transparent_0,transparent_calc(100%/13-1px),var(--border)_calc(100%/13-1px),var(--border)_calc(100%/13))]"
                  onClick={(event) => {
                    const rect = event.currentTarget.getBoundingClientRect()
                    const minutes =
                      Math.round(
                        (((event.clientX - rect.left) / rect.width) * span) / 30
                      ) * 30
                    onPick?.(
                      new Date(day.getTime() + (h0 * 60 + minutes) * 60_000)
                    )
                  }}
                >
                  {result
                    ? (result[a.email] ?? []).map((p, i) => {
                        const s = pct(new Date(p.start))
                        const e = pct(new Date(p.end))
                        return (
                          <span
                            key={i}
                            title={`${labels[p.status ?? "busy"]}: ${time(new Date(p.start))} – ${time(new Date(p.end))}`}
                            className={cn(
                              "absolute inset-y-1 rounded-sm",
                              p.status === "tentative"
                                ? "bg-[repeating-linear-gradient(45deg,var(--chart-2)_0,var(--chart-2)_3px,transparent_3px,transparent_6px)]"
                                : p.status === "away"
                                  ? "bg-violet-500/60"
                                  : "bg-[var(--chart-2)]"
                            )}
                            style={{
                              left: `${s}%`,
                              width: `${Math.max(0.5, e - s)}%`,
                            }}
                          />
                        )
                      })
                    : null}
                </div>
              </li>
            ))}
            {proposedStart ? (
              <span
                aria-label={labels.proposed}
                className="pointer-events-none absolute inset-y-0 rounded border-2 border-primary bg-primary/10"
                style={{
                  left: `calc(10rem + (100% - 10rem) * ${pct(proposedStart) / 100})`,
                  width: `calc((100% - 10rem) * ${duration / span})`,
                }}
              />
            ) : null}
          </ul>
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <SparklesIcon className="size-3.5" /> {labels.suggestions}
        </p>
        <div aria-live="polite" className="flex flex-wrap gap-1.5">
          {!result ? (
            <span className="text-xs text-muted-foreground">
              {labels.loading}
            </span>
          ) : slots.length ? (
            slots.map((s) => (
              <Button
                key={s.toISOString()}
                size="sm"
                variant={
                  proposedStart?.getTime() === s.getTime()
                    ? "default"
                    : "outline"
                }
                aria-label={labels.pick.replace("{time}", time(s))}
                onClick={() => onPick?.(s)}
              >
                {time(s)}
              </Button>
            ))
          ) : (
            <span className="text-xs text-muted-foreground">
              {labels.noSuggestions}
            </span>
          )}
        </div>
      </div>
    </section>
  )
}
