import { CalendarRangeIcon, TargetIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** Points (or issues) of a sprint per status category. */
export interface SprintProgress {
  todo: number
  inProgress: number
  done: number
}

/** The texts of the sprint header. */
export interface SprintHeaderLabels {
  goal: string
  progress: string
  todo: string
  inProgress: string
  done: string
}

export const SPRINT_HEADER_LABELS: SprintHeaderLabels = {
  goal: "Sprint goal",
  progress: "Sprint progress",
  todo: "To do",
  inProgress: "In progress",
  done: "Done",
}

/**
 * The head of a board or sprint: name, dates, days left, the goal and a progress bar split into
 * to do, in progress and done (points or issues, as `unit` says). `actions` takes buttons such
 * as "Complete sprint"; `children` a filter row (search, assignee avatars).
 */
export function SprintHeader({
  name,
  dates,
  remaining,
  goal,
  progress,
  unit = "pts",
  actions,
  children,
  labels: custom,
  className,
}: {
  name: React.ReactNode
  /** "Dec 2 – Dec 13", formatted by the application. */
  dates?: React.ReactNode
  /** "6 days left". */
  remaining?: React.ReactNode
  goal?: React.ReactNode
  progress?: SprintProgress
  unit?: string
  actions?: React.ReactNode
  children?: React.ReactNode
  labels?: Partial<SprintHeaderLabels>
  className?: string
}) {
  const labels = { ...SPRINT_HEADER_LABELS, ...custom }
  const total = progress
    ? progress.todo + progress.inProgress + progress.done
    : 0
  const parts = progress
    ? ([
        ["done", progress.done, "bg-success", labels.done],
        ["inProgress", progress.inProgress, "bg-sky-500", labels.inProgress],
        ["todo", progress.todo, "bg-muted-foreground/30", labels.todo],
      ] as const)
    : []
  return (
    <header
      data-slot="sprint-header"
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="text-xl font-semibold tracking-tight">{name}</h1>
          {(dates || remaining) && (
            <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
              {dates && (
                <span className="inline-flex items-center gap-1">
                  <CalendarRangeIcon aria-hidden className="size-3.5" />
                  {dates}
                </span>
              )}
              {dates && remaining && <span aria-hidden>·</span>}
              {remaining && <span>{remaining}</span>}
            </p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {goal && (
        <p className="flex items-start gap-1.5 text-sm">
          <TargetIcon
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          />
          <span>
            <span className="sr-only">{labels.goal}: </span>
            {goal}
          </span>
        </p>
      )}
      {progress && total > 0 && (
        <div className="flex flex-col gap-1.5">
          <div
            role="img"
            aria-label={`${labels.progress}: ${parts.map(([, n, , label]) => `${label} ${n} ${unit}`).join(", ")}`}
            className="flex h-2 w-full overflow-hidden rounded-full bg-muted"
          >
            {parts.map(([key, n, color]) =>
              n > 0 ? (
                <span
                  key={key}
                  className={cn("h-full", color)}
                  style={{ width: `${(n / total) * 100}%` }}
                />
              ) : null
            )}
          </div>
          <ul className="flex flex-wrap gap-x-4 text-xs text-muted-foreground">
            {parts.map(([key, n, color, label]) => (
              <li key={key} className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden
                  className={cn("size-2 rounded-full", color)}
                />
                {label}
                <span className="font-medium text-foreground tabular-nums">
                  {n} {unit}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {children}
    </header>
  )
}
