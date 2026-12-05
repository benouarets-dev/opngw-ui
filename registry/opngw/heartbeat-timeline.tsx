"use client"

import {
  CircleAlertIcon,
  CircleCheckIcon,
  CircleSlashIcon,
  ClockIcon,
  HandIcon,
  LoaderCircleIcon,
  type LucideIcon,
} from "lucide-react"
import * as React from "react"

import {
  AgentAvatar,
  type AgentRef,
  formatCost,
  formatDateTime,
  formatDuration,
  formatRelative,
} from "@/components/opngw/agent-avatar"
import { type Tone, TONE_TEXT } from "@/components/opngw/status-badge"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

/** How a heartbeat run ended (or that it still runs). */
export type HeartbeatOutcome =
  "success" | "failed" | "skipped" | "running" | "waiting"

/** What woke the agent up. */
export type HeartbeatTrigger = "schedule" | "event" | "manual"

/** One wake-up of an agent and what it did. */
export interface HeartbeatRun {
  id: string
  /** ISO start time. */
  startedAt: string
  /** Missing while running. */
  durationMs?: number
  outcome: HeartbeatOutcome
  /** What it did, in one line: "Triaged 4 support tickets". */
  summary: string
  trigger?: HeartbeatTrigger
  /** Cost of the run in `currency` units. */
  cost?: number
  /** The run's transcript. */
  href?: string
}

/** An agent's schedule and its runs in the window. */
export interface HeartbeatAgent {
  agent: AgentRef
  /** The cron expression, e.g. "*\/30 * * * *". */
  schedule?: string
  /** The schedule in words: "Every 30 minutes". */
  scheduleLabel?: string
  /** ISO time of the next wake-up. */
  nextRunAt?: string
  runs: HeartbeatRun[]
}

/** The texts of the heartbeat timeline. */
export interface HeartbeatTimelineLabels {
  timeline: string
  runs: string
  /** Accessible name of an agent's track: `{agent}`. */
  track: string
  /** Before the next wake-up. */
  next: string
  /** The next wake-up marker. */
  nextRun: string
  now: string
  noSchedule: string
  noRuns: string
  /** Column headings of the runs list. */
  when: string
  agent: string
  summary: string
  outcome: string
  duration: string
  cost: string
  legend: string
  outcomes: Record<HeartbeatOutcome, string>
  triggers: Record<HeartbeatTrigger, string>
}

export const HEARTBEAT_TIMELINE_LABELS: HeartbeatTimelineLabels = {
  timeline: "Timeline",
  runs: "Runs",
  track: "Runs of {agent}",
  next: "Next",
  nextRun: "Next wake-up",
  now: "Now",
  noSchedule: "On demand",
  noRuns: "No runs in this window.",
  when: "When",
  agent: "Agent",
  summary: "What it did",
  outcome: "Outcome",
  duration: "Duration",
  cost: "Cost",
  legend: "Outcomes",
  outcomes: {
    success: "Succeeded",
    failed: "Failed",
    skipped: "Skipped",
    running: "Running",
    waiting: "Waiting for approval",
  },
  triggers: {
    schedule: "Schedule",
    event: "Event",
    manual: "Manual",
  },
}

const OUTCOME: Record<
  HeartbeatOutcome,
  { tone: Tone; icon: LucideIcon; bar: string }
> = {
  success: { tone: "success", icon: CircleCheckIcon, bar: "bg-success" },
  failed: { tone: "danger", icon: CircleAlertIcon, bar: "bg-destructive" },
  skipped: {
    tone: "neutral",
    icon: CircleSlashIcon,
    bar: "bg-muted-foreground/40",
  },
  running: { tone: "info", icon: LoaderCircleIcon, bar: "bg-info" },
  waiting: { tone: "warning", icon: HandIcon, bar: "bg-warning" },
}

function Outcome({
  outcome,
  labels,
  className,
}: {
  outcome: HeartbeatOutcome
  labels: HeartbeatTimelineLabels
  className?: string
}) {
  const { tone, icon: Icon } = OUTCOME[outcome]
  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-1 text-xs",
        className
      )}
    >
      <Icon
        aria-hidden
        className={cn(
          "size-3.5 shrink-0",
          TONE_TEXT[tone],
          outcome === "running" && "animate-spin motion-reduce:animate-none"
        )}
      />
      <span className="truncate">{labels.outcomes[outcome]}</span>
    </span>
  )
}

/**
 * When each agent woke up and what came of it. The timeline puts one track per agent over the
 * window (`from` → `to`) with a mark per run, coloured and named by its outcome, a "now" line
 * and the next scheduled wake-up as a hollow mark; each agent shows its schedule in words. The
 * runs tab lists every run newest first with what it did, outcome, trigger, duration and cost.
 * Marks are buttons with the run in words and a tooltip; `onRunSelect` gets the run. In a narrow
 * container the tracks turn into a list of each agent's latest runs, and the runs table into
 * cards.
 */
export function HeartbeatTimeline({
  agents,
  from,
  to,
  now,
  currency = "USD",
  defaultView = "timeline",
  onRunSelect,
  locale,
  timeZone,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  agents: HeartbeatAgent[]
  /** ISO start of the window. */
  from: string
  /** ISO end of the window. */
  to: string
  /** ISO "now", fixed so server and browser render the same. */
  now: string
  /** ISO 4217 code of the run costs. */
  currency?: string
  defaultView?: "timeline" | "runs"
  /** Called when a run's mark is activated. */
  onRunSelect?: (run: HeartbeatRun, agent: HeartbeatAgent) => void
  /** BCP 47 locale; default "en-US". */
  locale?: string
  /** Time zone of the times; default "UTC". */
  timeZone?: string
  labels?: Partial<HeartbeatTimelineLabels>
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...HEARTBEAT_TIMELINE_LABELS, ...custom }
  const start = new Date(from).getTime()
  const end = new Date(to).getTime()
  const span = Math.max(end - start, 1)
  const at = (iso: string) => ((new Date(iso).getTime() - start) / span) * 100
  const nowAt = at(now)
  const time = (iso: string) =>
    formatDateTime(iso, locale, timeZone, {
      hour: "2-digit",
      minute: "2-digit",
    })
  const dateTime = (iso: string) => formatDateTime(iso, locale, timeZone)

  // Ticks every 3 hours (or 6 for windows longer than a day).
  const step = (span > 26 * 3600_000 ? 6 : 3) * 3600_000
  const ticks: string[] = []
  for (let t = Math.ceil(start / step) * step; t <= end; t += step) {
    ticks.push(new Date(t).toISOString())
  }

  const allRuns = agents
    .flatMap((a) => a.runs.map((run) => ({ run, agent: a })))
    .sort(
      (x, y) =>
        new Date(y.run.startedAt).getTime() -
        new Date(x.run.startedAt).getTime()
    )

  function describe(run: HeartbeatRun) {
    return [
      time(run.startedAt),
      labels.outcomes[run.outcome],
      run.summary,
      run.durationMs !== undefined
        ? formatDuration(run.durationMs, locale)
        : undefined,
    ]
      .filter(Boolean)
      .join(" · ")
  }

  return (
    <UnderlineTabs
      defaultValue={defaultView}
      data-slot="heartbeat-timeline"
      className={cn("@container min-w-0", className)}
    >
      <UnderlineTabsList>
        <UnderlineTabsTrigger value="timeline">
          {labels.timeline}
        </UnderlineTabsTrigger>
        <UnderlineTabsTrigger value="runs" count={allRuns.length}>
          {labels.runs}
        </UnderlineTabsTrigger>
      </UnderlineTabsList>

      <UnderlineTabsContent value="timeline" className="flex flex-col gap-3">
        {/* Wide: one track per agent. */}
        <div className="hidden flex-col @3xl:flex">
          <div className="grid grid-cols-[13rem_1fr] gap-x-4">
            <span />
            <div
              aria-hidden
              className="relative h-5 text-xs text-muted-foreground"
            >
              {ticks.map((t) => (
                <span
                  key={t}
                  className="absolute -translate-x-1/2 tabular-nums"
                  style={{ left: `${at(t)}%` }}
                >
                  {time(t)}
                </span>
              ))}
            </div>
          </div>
          <ul className="flex flex-col">
            {agents.map((a) => (
              <li
                key={a.agent.id}
                className="grid grid-cols-[13rem_1fr] items-center gap-x-4 border-t py-2 first:border-t-0"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <AgentAvatar agent={a.agent} size="sm" />
                  <div className="flex min-w-0 flex-col leading-tight">
                    {a.agent.href ? (
                      <LinkAs
                        href={a.agent.href}
                        className="truncate rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        {a.agent.name}
                      </LinkAs>
                    ) : (
                      <span className="truncate text-sm font-medium">
                        {a.agent.name}
                      </span>
                    )}
                    <span
                      className="truncate text-xs text-muted-foreground"
                      title={a.schedule}
                    >
                      {a.scheduleLabel ?? a.schedule ?? labels.noSchedule}
                    </span>
                  </div>
                </div>
                <div
                  role="group"
                  aria-label={labels.track.replace("{agent}", a.agent.name)}
                  className="relative h-8 rounded-md bg-muted/50"
                >
                  {ticks.map((t) => (
                    <span
                      key={t}
                      aria-hidden
                      className="absolute inset-y-0 w-px bg-border"
                      style={{ left: `${at(t)}%` }}
                    />
                  ))}
                  {nowAt >= 0 && nowAt <= 100 && (
                    <span
                      aria-hidden
                      className="absolute -inset-y-1 z-10 w-0.5 rounded-full bg-foreground/60"
                      style={{ left: `${nowAt}%` }}
                    />
                  )}
                  {a.runs.map((run) => {
                    const left = at(run.startedAt)
                    if (left > 100 || left < -5) return null
                    const ends = run.durationMs
                      ? run.durationMs
                      : new Date(now).getTime() -
                        new Date(run.startedAt).getTime()
                    const width = (Math.max(ends, 0) / span) * 100
                    const meta = OUTCOME[run.outcome]
                    const Icon = meta.icon
                    return (
                      <Tooltip key={run.id}>
                        <TooltipTrigger
                          render={
                            <button
                              type="button"
                              aria-label={describe(run)}
                              onClick={() => onRunSelect?.(run, a)}
                              className={cn(
                                "absolute top-1/2 z-20 h-4 min-w-2 -translate-y-1/2 rounded-full ring-2 ring-background outline-none hover:h-5 focus-visible:ring-3 focus-visible:ring-ring",
                                meta.bar,
                                run.outcome === "running" &&
                                  "animate-pulse motion-reduce:animate-none"
                              )}
                              style={{
                                left: `${Math.max(left, 0)}%`,
                                width: `${Math.min(width, 100 - Math.max(left, 0))}%`,
                              }}
                            />
                          }
                        />
                        <TooltipContent className="flex-col items-start gap-0.5">
                          <span className="inline-flex items-center gap-1 font-medium">
                            <Icon aria-hidden className="size-3.5" />
                            {labels.outcomes[run.outcome]} ·{" "}
                            {time(run.startedAt)}
                          </span>
                          <span>{run.summary}</span>
                        </TooltipContent>
                      </Tooltip>
                    )
                  })}
                  {a.nextRunAt &&
                    at(a.nextRunAt) >= 0 &&
                    at(a.nextRunAt) <= 100 && (
                      <span
                        role="img"
                        aria-label={`${labels.nextRun}: ${time(a.nextRunAt)}`}
                        title={`${labels.nextRun}: ${time(a.nextRunAt)}`}
                        className="absolute top-1/2 z-20 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-foreground/60 bg-background"
                        style={{ left: `${at(a.nextRunAt)}%` }}
                      />
                    )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Narrow: each agent with its latest runs. */}
        <ul className="flex flex-col gap-2 @3xl:hidden">
          {agents.map((a) => {
            const latest = [...a.runs]
              .sort(
                (x, y) =>
                  new Date(y.startedAt).getTime() -
                  new Date(x.startedAt).getTime()
              )
              .slice(0, 3)
            return (
              <li
                key={a.agent.id}
                className="flex flex-col gap-2 rounded-xl border bg-card p-3"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <AgentAvatar agent={a.agent} size="sm" />
                  <div className="flex min-w-0 flex-1 flex-col leading-tight">
                    <span className="truncate text-sm font-medium">
                      {a.agent.name}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {a.scheduleLabel ?? a.schedule ?? labels.noSchedule}
                    </span>
                  </div>
                  {a.nextRunAt && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums">
                      <ClockIcon aria-hidden className="size-3.5" />
                      <span className="sr-only">{labels.next}</span>
                      {formatRelative(a.nextRunAt, now, locale)}
                    </span>
                  )}
                </div>
                {latest.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    {labels.noRuns}
                  </p>
                ) : (
                  <ol className="flex flex-col gap-1">
                    {latest.map((run) => (
                      <li
                        key={run.id}
                        className="grid grid-cols-[3rem_1fr] items-start gap-x-2 text-xs"
                      >
                        <time
                          dateTime={run.startedAt}
                          className="text-muted-foreground tabular-nums"
                        >
                          {time(run.startedAt)}
                        </time>
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <Outcome outcome={run.outcome} labels={labels} />
                          <span className="text-muted-foreground">
                            {run.summary}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            )
          })}
        </ul>

        <ul
          aria-label={labels.legend}
          className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
        >
          {(Object.keys(OUTCOME) as HeartbeatOutcome[]).map((o) => (
            <li key={o}>
              <Outcome outcome={o} labels={labels} />
            </li>
          ))}
          <li className="hidden items-center gap-1 @3xl:inline-flex">
            <span
              aria-hidden
              className="size-3 rounded-full border-2 border-dashed border-foreground/60"
            />
            {labels.nextRun}
          </li>
        </ul>
      </UnderlineTabsContent>

      <UnderlineTabsContent value="runs">
        {allRuns.length === 0 ? (
          <p className="py-6 text-sm text-muted-foreground">{labels.noRuns}</p>
        ) : (
          <>
            <table className="hidden w-full text-sm @2xl:table">
              <thead className="text-left text-xs text-muted-foreground">
                <tr className="border-b">
                  <th scope="col" className="py-2 pr-3 font-medium">
                    {labels.when}
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    {labels.agent}
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    {labels.summary}
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    {labels.outcome}
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    {labels.duration}
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">
                    {labels.cost}
                  </th>
                </tr>
              </thead>
              <tbody>
                {allRuns.map(({ run, agent }) => (
                  <tr key={run.id} className="border-b last:border-0">
                    <td className="py-2 pr-3 whitespace-nowrap text-muted-foreground tabular-nums">
                      <time dateTime={run.startedAt}>
                        {dateTime(run.startedAt)}
                      </time>
                    </td>
                    <td className="py-2 pr-3">
                      <span className="inline-flex items-center gap-2">
                        <AgentAvatar agent={agent.agent} size="sm" />
                        <span className="whitespace-nowrap">
                          {agent.agent.name}
                        </span>
                      </span>
                    </td>
                    <td className="py-2 pr-3">
                      {run.href ? (
                        <LinkAs
                          href={run.href}
                          className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                          {run.summary}
                        </LinkAs>
                      ) : (
                        run.summary
                      )}
                      {run.trigger && (
                        <span className="ml-2 text-xs text-muted-foreground">
                          {labels.triggers[run.trigger]}
                        </span>
                      )}
                    </td>
                    <td className="py-2 pr-3">
                      <Outcome outcome={run.outcome} labels={labels} />
                    </td>
                    <td className="py-2 pr-3 text-right whitespace-nowrap text-muted-foreground tabular-nums">
                      {run.durationMs !== undefined
                        ? formatDuration(run.durationMs, locale)
                        : "–"}
                    </td>
                    <td className="py-2 text-right whitespace-nowrap tabular-nums">
                      {run.cost !== undefined
                        ? formatCost(run.cost, currency, locale)
                        : "–"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="flex flex-col gap-2 @2xl:hidden">
              {allRuns.map(({ run, agent }) => (
                <li
                  key={run.id}
                  className="flex flex-col gap-1.5 rounded-xl border bg-card p-3 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <AgentAvatar agent={agent.agent} size="sm" />
                    <span className="min-w-0 flex-1 truncate font-medium">
                      {agent.agent.name}
                    </span>
                    <Outcome outcome={run.outcome} labels={labels} />
                  </div>
                  {run.href ? (
                    <LinkAs
                      href={run.href}
                      className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {run.summary}
                    </LinkAs>
                  ) : (
                    <p>{run.summary}</p>
                  )}
                  <p className="flex flex-wrap gap-x-3 text-xs text-muted-foreground tabular-nums">
                    <time dateTime={run.startedAt}>
                      {dateTime(run.startedAt)}
                    </time>
                    {run.durationMs !== undefined && (
                      <span>{formatDuration(run.durationMs, locale)}</span>
                    )}
                    {run.cost !== undefined && (
                      <span>{formatCost(run.cost, currency, locale)}</span>
                    )}
                    {run.trigger && <span>{labels.triggers[run.trigger]}</span>}
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
      </UnderlineTabsContent>
    </UnderlineTabs>
  )
}
