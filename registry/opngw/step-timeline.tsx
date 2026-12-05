import {
  CheckIcon,
  CircleDashedIcon,
  LoaderCircleIcon,
  MoonIcon,
  RotateCwIcon,
  XIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * The state of one step: `done`, `running` (now), `waiting` (sleeping or waiting for an event),
 * `retrying` (failed, tried again later), `failed` (for good) or `pending` (not reached yet).
 */
export type StepState =
  "done" | "running" | "waiting" | "retrying" | "failed" | "pending"

/** One step of a timeline. */
export interface TimelineStep {
  /** A stable key (the step's name). */
  id: string
  title: React.ReactNode
  state: StepState
  /** A line below the title: an outcome, an error, what it waits for. */
  detail?: React.ReactNode
  /** When it happened or is due, already formatted. */
  time?: React.ReactNode
  /** Attempts so far; shown from the second one on. */
  attempts?: number
}

/** The texts of the timeline. */
export interface StepTimelineLabels {
  /** Accessible name of the list. */
  label: string
  /** Accessible names of the states. */
  states: Record<StepState, string>
  /** "Attempt 3"; `{n}` is the number. */
  attempt: string
}

export const STEP_TIMELINE_LABELS: StepTimelineLabels = {
  label: "Steps",
  states: {
    done: "Done",
    running: "Running",
    waiting: "Waiting",
    retrying: "Retrying",
    failed: "Failed",
    pending: "Pending",
  },
  attempt: "Attempt {n}",
}

const ICON: Record<StepState, React.ElementType> = {
  done: CheckIcon,
  running: LoaderCircleIcon,
  waiting: MoonIcon,
  retrying: RotateCwIcon,
  failed: XIcon,
  pending: CircleDashedIcon,
}

const DOT: Record<StepState, string> = {
  done: "border-transparent bg-success text-background",
  running: "border-transparent bg-primary text-primary-foreground",
  waiting: "border-info/40 bg-info/10 text-info",
  retrying: "border-warning/40 bg-warning/10 text-warning",
  failed: "border-transparent bg-destructive text-background",
  pending: "border-dashed text-muted-foreground",
}

/**
 * The steps of a process as a vertical timeline: an order's fulfilment, a document's processing
 * pipeline, a ticket's SLA. Each step has a state with its own icon and colour, an optional
 * detail line, a time and its attempts, so durable workflows (retries, sleeps, waits) read at a
 * glance.
 */
export function StepTimeline({
  steps,
  label,
  labels: custom,
  className,
}: {
  /** The steps in order. */
  steps: TimelineStep[]
  /** @deprecated Use `labels.label`. */
  label?: string
  /** Texts; see `STEP_TIMELINE_LABELS`. */
  labels?: Partial<StepTimelineLabels>
  className?: string
}) {
  const labels = {
    ...STEP_TIMELINE_LABELS,
    ...(label ? { label } : null),
    ...custom,
    states: { ...STEP_TIMELINE_LABELS.states, ...custom?.states },
  }
  return (
    <ol
      aria-label={labels.label}
      data-slot="step-timeline"
      className={cn("flex flex-col", className)}
    >
      {steps.map((step, i) => {
        const Icon = ICON[step.state]
        const last = i === steps.length - 1
        return (
          <li
            key={step.id}
            data-state={step.state}
            aria-current={step.state === "running" ? "step" : undefined}
            className="relative flex gap-3 pb-5 last:pb-0"
          >
            {!last && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-7 bottom-0 left-3 w-px -translate-x-1/2 bg-border",
                  step.state === "done" && "bg-success/50"
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border bg-background",
                DOT[step.state]
              )}
            >
              <Icon
                aria-hidden
                className={cn(
                  "size-3.5",
                  step.state === "running" &&
                    "animate-spin motion-reduce:animate-none"
                )}
              />
              <span className="sr-only">{labels.states[step.state]}</span>
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span
                  className={cn(
                    "text-sm font-medium",
                    step.state === "pending" && "text-muted-foreground"
                  )}
                >
                  {step.title}
                </span>
                {step.time && (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {step.time}
                  </span>
                )}
              </div>
              {(step.detail || (step.attempts ?? 0) > 1) && (
                <p
                  className={cn(
                    "text-sm text-muted-foreground",
                    step.state === "failed" && "text-destructive"
                  )}
                >
                  {step.detail}
                  {(step.attempts ?? 0) > 1 && (
                    <span className="ml-1.5 rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                      {labels.attempt.replace("{n}", String(step.attempts))}
                    </span>
                  )}
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
