"use client"

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

/** One task of the onboarding checklist. */
export interface OnboardingTask {
  /** Stable id, passed to `onToggle`. */
  id: string
  /** One line naming the task. */
  title: string
  /** Shown when the task is expanded (not in `compact`). */
  description?: React.ReactNode
  /** Whether the task is finished. */
  done: boolean
  /** The button that does the task: a link with `href` (rendered with `linkAs`) or `onSelect`. */
  action?: { label: string; href?: string; onSelect?: () => void }
}

/** The texts of the onboarding pieces. */
export interface OnboardingLabels {
  /** `{done}`, `{total}`. */
  progress: string
  /** Accessible name of the checklist's close button. */
  dismiss: string
  /** Note when every task is done. */
  complete: string
  /** Wizard: next step. */
  next: string
  /** Wizard: previous step. */
  back: string
  /** Wizard: primary button on the last step. */
  finish: string
  /** Wizard: skips an optional step. */
  skip: string
  /** `{n}`, `{total}`. */
  step: string
  /** Welcome dialog: primary button. */
  getStarted: string
  /** Welcome dialog: closes it. */
  later: string
  /** Accessible name prefix of a task's tick button. */
  markDone: string
  /** Screen-reader suffix of a finished wizard step. */
  completed?: string
  /** Accessible name of the wizard's step list. */
  steps?: string
}

export const ONBOARDING_LABELS: OnboardingLabels = {
  progress: "{done} of {total} done",
  dismiss: "Hide the setup guide",
  complete: "All set. You finished the setup.",
  next: "Continue",
  back: "Back",
  finish: "Finish",
  skip: "Skip for now",
  step: "Step {n} of {total}",
  getStarted: "Get started",
  later: "Maybe later",
  markDone: "Mark as done",
  completed: "completed",
  steps: "Setup steps",
}

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""))

/** A progress bar with "n of m done". */
export function OnboardingProgress({
  done,
  total,
  variant = "bar",
  labels: custom,
  className,
}: {
  /** Finished tasks. */
  done: number
  /** All tasks. */
  total: number
  /** A bar, segmented steps or a ring. */
  variant?: "bar" | "segments" | "ring"
  /** Texts; defaults to `ONBOARDING_LABELS`. */
  labels?: Partial<OnboardingLabels>
  /** Classes for the root. */
  className?: string
}) {
  const labels = { ...ONBOARDING_LABELS, ...custom }
  const text = fill(labels.progress, { done, total })
  const share = total ? done / total : 0
  if (variant === "ring") {
    const r = 16
    const c = 2 * Math.PI * r
    return (
      <span
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={text}
        className={cn("inline-flex items-center gap-2 text-sm", className)}
      >
        <svg viewBox="0 0 40 40" className="size-9 -rotate-90" aria-hidden>
          <circle
            cx="20"
            cy="20"
            r={r}
            fill="none"
            strokeWidth="4"
            className="stroke-muted"
          />
          <circle
            cx="20"
            cy="20"
            r={r}
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${c * share} ${c}`}
            className="stroke-primary transition-[stroke-dasharray] motion-reduce:transition-none"
          />
        </svg>
        <span className="text-muted-foreground tabular-nums">{text}</span>
      </span>
    )
  }
  if (variant === "segments")
    return (
      <div className={cn("flex flex-col gap-1.5", className)}>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          aria-label={text}
          className="flex gap-1"
        >
          {Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              className={cn(
                "h-1.5 flex-1 rounded-full",
                i < done ? "bg-primary" : "bg-muted"
              )}
            />
          ))}
        </div>
        <span className="text-xs text-muted-foreground tabular-nums">
          {text}
        </span>
      </div>
    )
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-valuetext={text}
        aria-label={text}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none"
          style={{ width: `${Math.round(share * 100)}%` }}
        />
      </div>
      <span className="text-xs text-muted-foreground tabular-nums">{text}</span>
    </div>
  )
}

/**
 * A "get started" widget for the dashboard: progress, then the tasks; the first open task is
 * expanded with its description and action button, the others are one line each and expand on
 * click. Tasks can be ticked by hand (`onToggle`); when all are done the widget shows a done note.
 * `onDismiss` adds a close button. `compact` drops descriptions for a sidebar.
 */
export function OnboardingChecklist({
  title,
  description,
  tasks,
  onToggle,
  onDismiss,
  progress = "bar",
  compact = false,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  /** Heading of the widget. */
  title: React.ReactNode
  /** A line under the heading (hidden in `compact`). */
  description?: React.ReactNode
  /** The tasks in order; the first open one starts expanded. */
  tasks: OnboardingTask[]
  /** Lets the user tick tasks by hand; without it the ticks are read-only. */
  onToggle?: (id: string, done: boolean) => void
  /** Adds a close button. */
  onDismiss?: () => void
  /** Style of the progress indicator. */
  progress?: "bar" | "segments" | "ring"
  /** Drops descriptions, for a sidebar. */
  compact?: boolean
  /** The link component for task actions with `href`, e.g. Next's `Link`. */
  linkAs?: React.ElementType
  /** Texts; defaults to `ONBOARDING_LABELS`. */
  labels?: Partial<OnboardingLabels>
  /** Classes for the root. */
  className?: string
}) {
  const labels = { ...ONBOARDING_LABELS, ...custom }
  const done = tasks.filter((t) => t.done).length
  const firstOpen = tasks.find((t) => !t.done)?.id
  const [openId, setOpenId] = React.useState<string | null | undefined>(
    undefined
  )
  const open = openId === undefined ? firstOpen : openId
  return (
    <section
      data-slot="onboarding-checklist"
      className={cn(
        "flex flex-col gap-4 rounded-xl border bg-card p-4",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1.5">
          <h2 className="leading-none font-semibold">{title}</h2>
          {description && !compact && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {onDismiss && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={labels.dismiss}
            onClick={onDismiss}
          >
            <XIcon />
          </Button>
        )}
      </div>
      <OnboardingProgress
        done={done}
        total={tasks.length}
        variant={progress}
        labels={labels}
      />
      {done === tasks.length ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg bg-success/10 px-3 py-2 text-sm text-success"
        >
          <CheckIcon className="size-4" aria-hidden />
          {labels.complete}
        </p>
      ) : (
        <ol className="flex flex-col">
          {tasks.map((task) => {
            const expanded = open === task.id
            return (
              <li key={task.id} className="border-t first:border-t-0">
                <div className="flex items-center gap-3 py-2">
                  <button
                    type="button"
                    aria-label={`${labels.markDone}: ${task.title}`}
                    aria-pressed={task.done}
                    disabled={!onToggle}
                    onClick={() => onToggle?.(task.id, !task.done)}
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full border outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
                      task.done &&
                        "border-primary bg-primary text-primary-foreground"
                    )}
                  >
                    {task.done ? (
                      <CheckIcon className="size-3" aria-hidden />
                    ) : null}
                  </button>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setOpenId(expanded ? null : task.id)}
                    className={cn(
                      "flex flex-1 items-center justify-between gap-2 rounded-md text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      task.done && "text-muted-foreground line-through"
                    )}
                  >
                    {task.title}
                    <ChevronDownIcon
                      aria-hidden
                      className={cn(
                        "size-4 text-muted-foreground transition-transform",
                        expanded && "rotate-180"
                      )}
                    />
                  </button>
                </div>
                {expanded && (
                  <div className="flex flex-col items-start gap-3 pb-3 pl-8 text-sm text-muted-foreground">
                    {task.description && !compact && <p>{task.description}</p>}
                    {task.action &&
                      (task.action.href ? (
                        <Button
                          size="sm"
                          nativeButton={false}
                          render={<LinkAs href={task.action.href} />}
                        >
                          {task.action.label}
                        </Button>
                      ) : (
                        <Button size="sm" onClick={task.action.onSelect}>
                          {task.action.label}
                        </Button>
                      ))}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

/** One highlight of the welcome dialog. */
export interface WelcomeFeature {
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  title: string
  description: string
}

/**
 * The first-login dialog: an optional picture (`media`), a greeting, up to four highlights and
 * "Get started" / "Maybe later". Controlled with `open` and `onOpenChange`; `onStart` runs on the
 * primary button (e.g. open the setup wizard or start the product tour).
 */
export function WelcomeDialog({
  open,
  onOpenChange,
  title,
  description,
  features = [],
  media,
  onStart,
  labels: custom,
  className,
}: {
  /** Whether the dialog is shown. */
  open: boolean
  /** Called on "Maybe later", Esc, outside click and after "Get started". */
  onOpenChange: (open: boolean) => void
  /** The greeting. */
  title: React.ReactNode
  /** A line under the greeting. */
  description?: React.ReactNode
  /** Up to four highlights in a grid. */
  features?: WelcomeFeature[]
  /** A picture or illustration on top. */
  media?: React.ReactNode
  /** Runs on "Get started", before the dialog closes. */
  onStart?: () => void
  /** Texts; defaults to `ONBOARDING_LABELS`. */
  labels?: Partial<OnboardingLabels>
  /** Classes for the dialog content. */
  className?: string
}) {
  const labels = { ...ONBOARDING_LABELS, ...custom }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn("gap-5 overflow-hidden sm:max-w-lg", className)}
      >
        {media && (
          <div className="-mx-4 -mt-4 flex aspect-[2/1] items-center justify-center overflow-hidden border-b bg-muted">
            {media}
          </div>
        )}
        <DialogHeader>
          <DialogTitle className="text-xl">{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {features.length > 0 && (
          <ul className="grid gap-3 sm:grid-cols-2">
            {features.map((f) => (
              <li key={f.title} className="flex gap-3">
                {f.icon && (
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <f.icon className="size-4" aria-hidden />
                  </span>
                )}
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{f.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {f.description}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {labels.later}
          </Button>
          <Button
            onClick={() => {
              onStart?.()
              onOpenChange(false)
            }}
          >
            {labels.getStarted}
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** One step of the setup wizard. */
export interface WizardStep {
  /** Stable id of the step. */
  id: string
  /** Name in the step list and heading of the content. */
  title: string
  /** A line under the heading. */
  description?: string
  /** The step's form or text. */
  content: React.ReactNode
  /** The step can be skipped. */
  optional?: boolean
  /** Blocks "Continue" while false (e.g. a required field is empty). */
  valid?: boolean
}

/**
 * A multi-step setup wizard: the steps on the side (or on top on small screens, or `orientation=
 * "horizontal"`), the current step's content, and Back / Skip / Continue / Finish. Done steps are
 * checked and can be revisited. The step is controlled (`step`, `onStepChange`) or internal;
 * `onFinish` runs on the last step.
 */
export function SetupWizard({
  steps,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  onFinish,
  orientation = "vertical",
  labels: custom,
  className,
}: {
  /** The steps in order. */
  steps: WizardStep[]
  /** The current step (controlled), 0-based. */
  step?: number
  /** The first step when uncontrolled. */
  defaultStep?: number
  /** Called with the new step index. */
  onStepChange?: (step: number) => void
  /** Runs on "Finish" in the last step. */
  onFinish?: () => void
  /** Step list on the side (`vertical`, on top on phones) or always on top. */
  orientation?: "vertical" | "horizontal"
  /** Texts; defaults to `ONBOARDING_LABELS`. */
  labels?: Partial<OnboardingLabels>
  /** Classes for the root. */
  className?: string
}) {
  const labels = { ...ONBOARDING_LABELS, ...custom }
  const [stepState, setStepState] = React.useState(defaultStep)
  const [reachedState, setReached] = React.useState(defaultStep)
  const current = Math.min(stepProp ?? stepState, steps.length - 1)
  // A controlled step counts as reached too.
  const reached = Math.max(reachedState, current)
  const go = (n: number) => {
    setStepState(n)
    setReached((r) => Math.max(r, n))
    onStepChange?.(n)
  }
  const step = steps[current]
  const last = current === steps.length - 1
  const vertical = orientation === "vertical"
  return (
    <div
      data-slot="setup-wizard"
      className={cn(
        "grid gap-6 rounded-xl border bg-card p-4 sm:p-6",
        vertical && "md:grid-cols-[14rem_1fr]",
        className
      )}
    >
      <ol
        aria-label={labels.steps}
        className={cn(
          "flex gap-1",
          vertical ? "flex-row overflow-x-auto md:flex-col" : "flex-row"
        )}
      >
        {steps.map((s, i) => {
          const state =
            i === current
              ? "current"
              : i < reached || i < current
                ? "done"
                : "todo"
          return (
            <li key={s.id} className={cn(!vertical && "flex-1")}>
              <button
                type="button"
                disabled={i > reached}
                aria-current={i === current ? "step" : undefined}
                onClick={() => go(i)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                  state === "current" && "bg-muted font-medium",
                  !vertical && "flex-col text-center"
                )}
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums",
                    state === "done" &&
                      "border-primary bg-primary text-primary-foreground",
                    state === "current" && "border-primary text-primary"
                  )}
                >
                  {state === "done" ? (
                    <CheckIcon className="size-3.5" aria-hidden />
                  ) : (
                    i + 1
                  )}
                </span>
                <span className={cn(!vertical && "hidden sm:inline")}>
                  {s.title}
                </span>
                {!vertical && (
                  <span className="sr-only sm:hidden">{s.title}</span>
                )}
                {state === "done" && labels.completed && (
                  <span className="sr-only">, {labels.completed}</span>
                )}
              </button>
            </li>
          )
        })}
      </ol>
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-col gap-1">
          <p className="text-xs text-muted-foreground tabular-nums">
            {fill(labels.step, { n: current + 1, total: steps.length })}
          </p>
          <h2 className="text-lg font-semibold">{step.title}</h2>
          {step.description && (
            <p className="text-sm text-muted-foreground">{step.description}</p>
          )}
        </div>
        <div>{step.content}</div>
        <div className="flex items-center justify-between gap-2 border-t pt-4">
          <Button
            variant="ghost"
            disabled={current === 0}
            onClick={() => go(current - 1)}
          >
            <ArrowLeftIcon data-icon="inline-start" />
            {labels.back}
          </Button>
          <div className="flex gap-2">
            {step.optional && !last && (
              <Button variant="outline" onClick={() => go(current + 1)}>
                {labels.skip}
              </Button>
            )}
            <Button
              disabled={step.valid === false}
              onClick={() => (last ? onFinish?.() : go(current + 1))}
            >
              {last ? labels.finish : labels.next}
              {!last && <ArrowRightIcon data-icon="inline-end" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
