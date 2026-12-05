"use client"

import {
  ChevronRightIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  LoaderCircleIcon,
  type LucideIcon,
  RotateCcwIcon,
  WrenchIcon,
} from "lucide-react"
import * as React from "react"

import { formatDuration } from "@/components/opngw/agent-avatar"
import { JsonViewer } from "@/components/opngw/json-viewer"
import { type Tone, TONE_TEXT } from "@/components/opngw/status-badge"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"

/** Where a tool call stands. */
export type ToolCallStatus = "pending" | "running" | "success" | "error"

/** One call of a tool by an agent. */
export interface ToolCall {
  id: string
  /** The tool's name, e.g. "github.create_pull_request". */
  tool: string
  status: ToolCallStatus
  /** The arguments the agent passed (a value or a JSON string). */
  args?: unknown
  /** What the tool returned. */
  result?: unknown
  /** The error message of a failed call. */
  error?: string
  /** How long the call took, in milliseconds. */
  durationMs?: number
  /** How many times it was tried; shown from 2. */
  attempts?: number
}

/** The texts of the tool call card and chip. */
export interface ToolCallCardLabels {
  pending: string
  running: string
  success: string
  error: string
  arguments: string
  result: string
  noArguments: string
  retry: string
  /** `{n}` is the number of attempts. */
  attempts: string
  /** Accessible name of the expand button: `{tool}`. */
  toggle: string
}

export const TOOL_CALL_CARD_LABELS: ToolCallCardLabels = {
  pending: "Pending",
  running: "Running",
  success: "Succeeded",
  error: "Failed",
  arguments: "Arguments",
  result: "Result",
  noArguments: "No arguments",
  retry: "Retry",
  attempts: "{n} attempts",
  toggle: "Details of {tool}",
}

/** Tone and icon of each tool call state. */
export const TOOL_CALL_STATUS: Record<
  ToolCallStatus,
  { tone: Tone; icon: LucideIcon }
> = {
  pending: { tone: "neutral", icon: CircleDashedIcon },
  running: { tone: "info", icon: LoaderCircleIcon },
  success: { tone: "success", icon: CircleCheckIcon },
  error: { tone: "danger", icon: CircleAlertIcon },
}

function StatusLabel({
  status,
  labels,
  compact,
}: {
  status: ToolCallStatus
  labels: ToolCallCardLabels
  compact?: boolean
}) {
  const { tone, icon: Icon } = TOOL_CALL_STATUS[status]
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 text-xs",
        TONE_TEXT[tone]
      )}
    >
      <Icon
        aria-hidden
        className={cn(
          "size-3.5",
          status === "running" && "animate-spin motion-reduce:animate-none"
        )}
      />
      <span className={cn(compact && "sr-only")}>{labels[status]}</span>
    </span>
  )
}

/**
 * One tool call of an agent: the tool's name, its state with icon and label, the duration and
 * the number of attempts in the header; the arguments and the result (or the error) as
 * collapsible JSON below. `onRetry` adds a "Retry" button to failed calls. Collapsed calls keep
 * the error visible, so a failure never hides behind a click.
 */
export function ToolCallCard({
  call,
  defaultOpen,
  onRetry,
  locale,
  labels: custom,
  className,
}: {
  call: ToolCall
  /** Start expanded; by default failed calls start open. */
  defaultOpen?: boolean
  /** Shows "Retry" on failed calls; called with the call. */
  onRetry?: (call: ToolCall) => void
  /** Formats the duration; default "en-US". */
  locale?: string
  labels?: Partial<ToolCallCardLabels>
  className?: string
}) {
  const labels = { ...TOOL_CALL_CARD_LABELS, ...custom }
  const [open, setOpen] = React.useState(defaultOpen ?? call.status === "error")
  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      data-slot="tool-call-card"
      data-status={call.status}
      className={cn(
        "@container min-w-0 rounded-lg border bg-card text-sm",
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-2 px-3 py-2">
        <CollapsibleTrigger
          aria-label={labels.toggle.replace("{tool}", call.tool)}
          className="group/tc -ml-1 flex min-w-0 flex-1 items-center gap-2 rounded-md px-1 py-0.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronRightIcon
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[panel-open]/tc:rotate-90"
          />
          <WrenchIcon
            aria-hidden
            className="size-3.5 shrink-0 text-muted-foreground"
          />
          <code className="min-w-0 truncate font-mono text-xs font-medium">
            {call.tool}
          </code>
        </CollapsibleTrigger>
        <StatusLabel status={call.status} labels={labels} />
        {call.attempts !== undefined && call.attempts > 1 && (
          <span className="hidden text-xs text-muted-foreground tabular-nums @xs:inline">
            {labels.attempts.replace("{n}", String(call.attempts))}
          </span>
        )}
        {call.durationMs !== undefined && (
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {formatDuration(call.durationMs, locale)}
          </span>
        )}
      </div>
      {call.status === "error" && call.error && !open && (
        <p className="border-t px-3 py-2 text-xs break-words text-destructive">
          {call.error}
        </p>
      )}
      <CollapsibleContent className="flex flex-col gap-3 border-t px-3 py-3">
        <section className="flex min-w-0 flex-col gap-1.5">
          <h4 className="text-xs font-medium text-muted-foreground">
            {labels.arguments}
          </h4>
          {call.args === undefined ? (
            <p className="text-xs text-muted-foreground">
              {labels.noArguments}
            </p>
          ) : (
            <JsonViewer
              value={call.args}
              label={`${call.tool} ${labels.arguments}`}
              defaultOpen={2}
            />
          )}
        </section>
        {call.status === "error" && call.error && (
          <p className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs break-words text-destructive">
            {call.error}
          </p>
        )}
        {call.result !== undefined && (
          <section className="flex min-w-0 flex-col gap-1.5">
            <h4 className="text-xs font-medium text-muted-foreground">
              {labels.result}
            </h4>
            <JsonViewer
              value={call.result}
              label={`${call.tool} ${labels.result}`}
              defaultOpen={1}
            />
          </section>
        )}
        {call.status === "error" && onRetry && (
          <div>
            <Button variant="outline" size="sm" onClick={() => onRetry(call)}>
              <RotateCcwIcon />
              {labels.retry}
            </Button>
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  )
}

/**
 * A tool call as a small chip for chat messages: the tool's name and its state as an icon,
 * with the state's name for screen readers and as a tooltip.
 */
export function ToolCallChip({
  call,
  labels: custom,
  className,
}: {
  call: Pick<ToolCall, "tool" | "status">
  labels?: Partial<ToolCallCardLabels>
  className?: string
}) {
  const labels = { ...TOOL_CALL_CARD_LABELS, ...custom }
  return (
    <span
      data-slot="tool-call-chip"
      data-status={call.status}
      title={`${call.tool}: ${labels[call.status]}`}
      className={cn(
        "inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-md border bg-muted/40 px-2 py-0.5",
        className
      )}
    >
      <WrenchIcon
        aria-hidden
        className="size-3 shrink-0 text-muted-foreground"
      />
      <code className="min-w-0 truncate font-mono text-xs">{call.tool}</code>
      <StatusLabel status={call.status} labels={labels} compact />
    </span>
  )
}
