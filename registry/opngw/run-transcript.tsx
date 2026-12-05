"use client"

import {
  ArrowRightLeftIcon,
  BotIcon,
  BrainIcon,
  ChevronRightIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleSlashIcon,
  ClockIcon,
  HeartPulseIcon,
  ListChecksIcon,
  LoaderCircleIcon,
  type LucideIcon,
  MessageSquareIcon,
  ShieldCheckIcon,
  SquareCheckBigIcon,
  SquareIcon,
  TicketIcon,
  UserIcon,
  WrenchIcon,
} from "lucide-react"
import * as React from "react"

import {
  type AgentRef,
  AgentName,
  formatCost,
  formatDateTime,
  formatDuration,
  formatTokens,
} from "@/components/opngw/agent-avatar"
import { renderMarkdown } from "@/components/opngw/markdown-editor"
import { type Tone, TONE_TEXT } from "@/components/opngw/status-badge"
import {
  type ToolCall,
  ToolCallCard,
  type ToolCallCardLabels,
} from "@/components/opngw/tool-call-card"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"

/** What woke the agent up for this run. */
export type RunTrigger = "heartbeat" | "task" | "chat" | "approval"

/** Where a run stands. */
export type RunStatus = "running" | "success" | "error" | "cancelled"

/** One step of a run's transcript. Markdown is allowed in message and thinking text. */
export type RunStep =
  | {
      id: string
      type: "message"
      role: "system" | "user" | "assistant"
      content: string
      /** Who wrote a user message (a human or another agent). */
      author?: string
    }
  | {
      id: string
      /** Reasoning the model shared; collapsed by default. */
      type: "thinking"
      content: string
      durationMs?: number
    }
  | {
      id: string
      type: "plan"
      items: { label: string; done?: boolean }[]
    }
  | { id: string; type: "tool"; call: ToolCall }
  | {
      id: string
      /** Work passed on to another agent or a human. */
      type: "handoff"
      to: AgentRef
      reason?: string
    }

/** The kind of a trace span; it picks the span's colour in a fixed order. */
export type RunSpanKind = "run" | "llm" | "tool" | "handoff" | "guardrail"

/** One span of a run's trace; times are milliseconds from the start of the run. */
export interface RunSpan {
  id: string
  /** The span it is nested in; none for the root. */
  parentId?: string
  name: string
  kind: RunSpanKind
  startMs: number
  durationMs: number
  status?: "success" | "error"
  /** Tokens in and out of an LLM span. */
  tokens?: { in: number; out: number }
  cost?: number
  /** A model name or other detail, shown when the span is expanded. */
  detail?: string
}

/** A run of one agent, with the totals of its header. */
export interface AgentRun {
  id: string
  agent: AgentRef
  trigger: RunTrigger
  status: RunStatus
  /** ISO start time. */
  startedAt: string
  durationMs: number
  tokensIn: number
  tokensOut: number
  cost: number
  /** ISO 4217, default USD. */
  currency?: string
  /** The model of the run. */
  model?: string
  /** The task the run worked on. */
  task?: { key?: string; title: string; href?: string }
  steps: RunStep[]
  /** The trace; without it the "Trace" tab is left out. */
  spans?: RunSpan[]
}

/** The texts of the run transcript. */
export interface RunTranscriptLabels {
  transcript: string
  trace: string
  triggers: Record<RunTrigger, string>
  statuses: Record<RunStatus, string>
  roles: { system: string; user: string; assistant: string }
  kinds: Record<RunSpanKind, string>
  thinking: string
  plan: string
  /** `{name}` is the agent or human it went to. */
  handoff: string
  started: string
  duration: string
  tokens: string
  /** `{in}` and `{out}`. */
  tokensValue: string
  cost: string
  model: string
  task: string
  /** Accessible name of the trace: `{n}` spans. */
  traceLabel: string
  /** Read out per span: `{kind}`, `{start}`, `{duration}`. */
  spanSummary: string
  empty: string
  /** Accessible name of the trace legend. */
  legend: string
  detail: string
  tool?: Partial<ToolCallCardLabels>
}

export const RUN_TRANSCRIPT_LABELS: RunTranscriptLabels = {
  transcript: "Transcript",
  trace: "Trace",
  triggers: {
    heartbeat: "Heartbeat",
    task: "Task",
    chat: "Chat",
    approval: "Approval",
  },
  statuses: {
    running: "Running",
    success: "Succeeded",
    error: "Failed",
    cancelled: "Cancelled",
  },
  roles: { system: "System", user: "User", assistant: "Agent" },
  kinds: {
    run: "Run",
    llm: "Generation",
    tool: "Tool call",
    handoff: "Handoff",
    guardrail: "Guardrail",
  },
  thinking: "Thinking",
  plan: "Plan",
  handoff: "Handed off to {name}",
  started: "Started",
  duration: "Duration",
  tokens: "Tokens",
  tokensValue: "{in} in · {out} out",
  cost: "Cost",
  model: "Model",
  task: "Task",
  traceLabel: "Trace with {n} spans",
  spanSummary: "{kind}, starts at {start}, takes {duration}",
  empty: "This run has no steps yet.",
  legend: "Span kinds",
  detail: "Detail",
  tool: undefined,
}

const RUN_STATUS: Record<RunStatus, { tone: Tone; icon: LucideIcon }> = {
  running: { tone: "info", icon: LoaderCircleIcon },
  success: { tone: "success", icon: CircleCheckIcon },
  error: { tone: "danger", icon: CircleAlertIcon },
  cancelled: { tone: "neutral", icon: CircleSlashIcon },
}

const TRIGGER_ICON: Record<RunTrigger, LucideIcon> = {
  heartbeat: HeartPulseIcon,
  task: TicketIcon,
  chat: MessageSquareIcon,
  approval: ShieldCheckIcon,
}

/** Colour and icon per span kind, in the fixed chart order. */
const KIND: Record<RunSpanKind, { color: string; icon: LucideIcon }> = {
  run: { color: "var(--chart-1)", icon: BotIcon },
  llm: { color: "var(--chart-2)", icon: BrainIcon },
  tool: { color: "var(--chart-3)", icon: WrenchIcon },
  handoff: { color: "var(--chart-4)", icon: ArrowRightLeftIcon },
  guardrail: { color: "var(--chart-5)", icon: ShieldCheckIcon },
}

/** A run's status as an outline badge with icon and label. */
export function RunStatusBadge({
  status,
  labels,
  className,
}: {
  status: RunStatus
  labels?: Partial<Record<RunStatus, string>>
  className?: string
}) {
  const { tone, icon: Icon } = RUN_STATUS[status]
  return (
    <Badge
      variant="outline"
      data-slot="run-status-badge"
      className={cn("gap-1.5 font-normal", className)}
    >
      <Icon
        aria-hidden
        className={cn(
          TONE_TEXT[tone],
          status === "running" && "animate-spin motion-reduce:animate-none"
        )}
      />
      {labels?.[status] ?? RUN_TRANSCRIPT_LABELS.statuses[status]}
    </Badge>
  )
}

/**
 * One agent run: a header with the agent, the trigger (heartbeat, task, chat, approval), the
 * state, tokens in and out, cost, duration and start; below, tabs for the transcript and the
 * trace. The transcript shows system, user and agent messages (Markdown), thinking (collapsed),
 * plans as checklists, tool calls with their JSON and handoffs. The trace is a waterfall of
 * nested spans on one time axis, coloured by kind in the fixed chart order with the kind also
 * as icon and text; it is a list, so screen readers read every span with its start and length,
 * and on narrow widths each bar moves under its name.
 */
export function RunTranscript({
  run,
  defaultTab = "transcript",
  onRetryTool,
  locale,
  timeZone,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  run: AgentRun
  /** The tab shown first. */
  defaultTab?: "transcript" | "trace"
  /** Shows "Retry" on failed tool calls. */
  onRetryTool?: (call: ToolCall) => void
  /** For numbers, money and dates; default "en-US". */
  locale?: string
  /** For the start time; default UTC, so server and browser agree. */
  timeZone?: string
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  labels?: Partial<RunTranscriptLabels>
  className?: string
}) {
  const labels = { ...RUN_TRANSCRIPT_LABELS, ...custom }
  const TriggerIcon = TRIGGER_ICON[run.trigger]
  const stats: { label: string; value: React.ReactNode }[] = [
    {
      label: labels.started,
      value: formatDateTime(run.startedAt, locale, timeZone, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
    { label: labels.duration, value: formatDuration(run.durationMs, locale) },
    {
      label: labels.tokens,
      value: labels.tokensValue
        .replace("{in}", formatTokens(run.tokensIn, locale))
        .replace("{out}", formatTokens(run.tokensOut, locale)),
    },
    { label: labels.cost, value: formatCost(run.cost, run.currency, locale) },
  ]
  if (run.model) stats.push({ label: labels.model, value: run.model })
  return (
    <section
      data-slot="run-transcript"
      className={cn("@container flex min-w-0 flex-col gap-4", className)}
    >
      <header className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <AgentName agent={run.agent} size="md" linkAs={LinkAs} />
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <TriggerIcon aria-hidden className="size-3.5" />
            {labels.triggers[run.trigger]}
          </span>
          <RunStatusBadge
            status={run.status}
            labels={labels.statuses}
            className="@md:ml-auto"
          />
        </div>
        {run.task && (
          <p className="flex min-w-0 items-center gap-1.5 text-sm">
            <span className="sr-only">{labels.task}: </span>
            <TicketIcon
              aria-hidden
              className="size-3.5 shrink-0 text-muted-foreground"
            />
            {run.task.key && (
              <span className="shrink-0 font-mono text-xs text-muted-foreground">
                {run.task.key}
              </span>
            )}
            {run.task.href ? (
              <LinkAs
                href={run.task.href}
                className="truncate rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {run.task.title}
              </LinkAs>
            ) : (
              <span className="truncate">{run.task.title}</span>
            )}
          </p>
        )}
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 @lg:grid-cols-5">
          {stats.map((s) => (
            <div key={s.label} className="flex min-w-0 flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">{s.label}</dt>
              <dd className="truncate text-sm font-medium tabular-nums">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </header>
      {run.spans && run.spans.length > 0 ? (
        <UnderlineTabs defaultValue={defaultTab}>
          <UnderlineTabsList>
            <UnderlineTabsTrigger value="transcript" count={run.steps.length}>
              {labels.transcript}
            </UnderlineTabsTrigger>
            <UnderlineTabsTrigger value="trace" count={run.spans.length}>
              {labels.trace}
            </UnderlineTabsTrigger>
          </UnderlineTabsList>
          <UnderlineTabsContent value="transcript">
            <Steps
              run={run}
              labels={labels}
              onRetryTool={onRetryTool}
              locale={locale}
              linkAs={LinkAs}
            />
          </UnderlineTabsContent>
          <UnderlineTabsContent value="trace">
            <RunTrace
              spans={run.spans}
              currency={run.currency}
              locale={locale}
              labels={labels}
            />
          </UnderlineTabsContent>
        </UnderlineTabs>
      ) : (
        <Steps
          run={run}
          labels={labels}
          onRetryTool={onRetryTool}
          locale={locale}
          linkAs={LinkAs}
        />
      )}
    </section>
  )
}

function Steps({
  run,
  labels,
  onRetryTool,
  locale,
  linkAs,
}: {
  run: AgentRun
  labels: RunTranscriptLabels
  onRetryTool?: (call: ToolCall) => void
  locale?: string
  linkAs: React.ElementType
}) {
  if (run.steps.length === 0) {
    return <p className="py-6 text-sm text-muted-foreground">{labels.empty}</p>
  }
  return (
    <ol className="flex min-w-0 flex-col gap-3">
      {run.steps.map((step) => (
        <li key={step.id} className="min-w-0">
          {step.type === "message" ? (
            <Message
              step={step}
              agent={run.agent}
              labels={labels}
              linkAs={linkAs}
            />
          ) : step.type === "thinking" ? (
            <Collapsible className="rounded-lg border border-dashed">
              <CollapsibleTrigger className="group/think flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
                <ChevronRightIcon
                  aria-hidden
                  className="size-4 transition-transform group-data-[panel-open]/think:rotate-90"
                />
                <BrainIcon aria-hidden className="size-3.5" />
                <span className="font-medium">{labels.thinking}</span>
                {step.durationMs !== undefined && (
                  <span className="ml-auto tabular-nums">
                    {formatDuration(step.durationMs, locale)}
                  </span>
                )}
              </CollapsibleTrigger>
              <CollapsibleContent className="flex flex-col gap-2 border-t border-dashed px-3 py-2 text-sm text-muted-foreground">
                {renderMarkdown(step.content, linkAs, step.id)}
              </CollapsibleContent>
            </Collapsible>
          ) : step.type === "plan" ? (
            <div className="flex flex-col gap-2 rounded-lg border bg-card px-3 py-2.5">
              <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <ListChecksIcon aria-hidden className="size-3.5" />
                {labels.plan}
              </p>
              <ul className="flex flex-col gap-1 text-sm">
                {step.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    {item.done ? (
                      <SquareCheckBigIcon
                        aria-hidden
                        className="mt-0.5 size-4 shrink-0 text-success"
                      />
                    ) : (
                      <SquareIcon
                        aria-hidden
                        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      />
                    )}
                    <span
                      className={cn(
                        "min-w-0",
                        item.done && "text-muted-foreground"
                      )}
                    >
                      <span className="sr-only">{item.done ? "✓ " : "○ "}</span>
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : step.type === "tool" ? (
            <ToolCallCard
              call={step.call}
              onRetry={onRetryTool}
              locale={locale}
              labels={labels.tool}
            />
          ) : (
            <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-lg border bg-muted/30 px-3 py-2 text-sm">
              <ArrowRightLeftIcon
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground"
              />
              <span className="font-medium">
                {labels.handoff.replace("{name}", step.to.name)}
              </span>
              {step.reason && (
                <span className="min-w-0 text-muted-foreground">
                  {step.reason}
                </span>
              )}
            </div>
          )}
        </li>
      ))}
    </ol>
  )
}

function Message({
  step,
  agent,
  labels,
  linkAs,
}: {
  step: Extract<RunStep, { type: "message" }>
  agent: AgentRef
  labels: RunTranscriptLabels
  linkAs: React.ElementType
}) {
  const Icon =
    step.role === "assistant"
      ? BotIcon
      : step.role === "user"
        ? UserIcon
        : ClockIcon
  const who =
    step.role === "assistant"
      ? agent.name
      : (step.author ?? labels.roles[step.role])
  return (
    <article
      className={cn(
        "flex min-w-0 flex-col gap-1.5 rounded-lg px-3 py-2.5 text-sm",
        step.role === "assistant" && "border bg-card",
        step.role === "user" && "bg-muted/50",
        step.role === "system" &&
          "border border-dashed font-mono text-xs text-muted-foreground"
      )}
    >
      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Icon aria-hidden className="size-3.5" />
        {who}
        {step.role !== "assistant" && step.author && (
          <span className="font-normal">· {labels.roles[step.role]}</span>
        )}
      </p>
      <div className="flex min-w-0 flex-col gap-2 break-words">
        {step.role === "system" ? (
          <p className="whitespace-pre-wrap">{step.content}</p>
        ) : (
          renderMarkdown(step.content, linkAs, step.id)
        )}
      </div>
    </article>
  )
}

/** Orders spans depth-first under their parents and notes each one's depth. */
function flatten(spans: RunSpan[]) {
  const children = new Map<string | undefined, RunSpan[]>()
  for (const s of spans) {
    const key = spans.some((p) => p.id === s.parentId) ? s.parentId : undefined
    children.set(key, [...(children.get(key) ?? []), s])
  }
  const out: { span: RunSpan; depth: number }[] = []
  const walk = (parent: string | undefined, depth: number) => {
    for (const s of [...(children.get(parent) ?? [])].sort(
      (a, b) => a.startMs - b.startMs
    )) {
      out.push({ span: s, depth })
      walk(s.id, depth + 1)
    }
  }
  walk(undefined, 0)
  return out
}

/** Four or five round tick values across `total` milliseconds. */
function ticks(total: number) {
  const steps = [
    100, 250, 500, 1000, 2000, 5000, 10_000, 15_000, 30_000, 60_000, 120_000,
    300_000,
  ]
  const step = steps.find((s) => total / s <= 5) ?? total / 4
  const out: number[] = []
  for (let t = 0; t <= total; t += step) out.push(t)
  return out
}

/**
 * The trace of a run as a waterfall: each span a bar placed by its start and length on one
 * time axis, indented under its parent, coloured by kind (`--chart-1` to `--chart-5` in a
 * fixed order) with the kind as icon. A span expands to show its tokens, cost and detail.
 */
export function RunTrace({
  spans,
  currency,
  locale,
  labels: custom,
  className,
}: {
  spans: RunSpan[]
  /** ISO 4217 of span costs, default USD. */
  currency?: string
  /** For numbers and durations; default "en-US". */
  locale?: string
  labels?: Partial<RunTranscriptLabels>
  className?: string
}) {
  const labels = { ...RUN_TRANSCRIPT_LABELS, ...custom }
  const rows = flatten(spans)
  const total = Math.max(1, ...spans.map((s) => s.startMs + s.durationMs))
  const marks = ticks(total)
  const [open, setOpen] = React.useState<string | null>(null)
  const kinds = [...new Set(spans.map((s) => s.kind))]
  return (
    <div
      data-slot="run-trace"
      className={cn("@container flex min-w-0 flex-col gap-3", className)}
    >
      <ul
        aria-label={labels.legend}
        className="flex flex-wrap gap-x-4 gap-y-1 text-xs"
      >
        {(["run", "llm", "tool", "handoff", "guardrail"] as const)
          .filter((k) => kinds.includes(k))
          .map((k) => {
            const Icon = KIND[k].icon
            return (
              <li key={k} className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="size-2.5 rounded-sm"
                  style={{ background: KIND[k].color }}
                />
                <Icon aria-hidden className="size-3.5 text-muted-foreground" />
                {labels.kinds[k]}
              </li>
            )
          })}
      </ul>
      <div className="min-w-0 rounded-lg border">
        {/* The axis: only where name and bar sit side by side. */}
        <div
          aria-hidden
          className="hidden border-b px-3 py-1.5 text-[11px] text-muted-foreground tabular-nums @xl:grid @xl:grid-cols-[minmax(10rem,16rem)_1fr] @xl:gap-3"
        >
          <span />
          <span className="relative h-4">
            {marks.map((t) => (
              <span
                key={t}
                className="absolute -translate-x-1/2 whitespace-nowrap first:translate-x-0 last:-translate-x-full"
                style={{ left: `${(t / total) * 100}%` }}
              >
                {formatDuration(t, locale)}
              </span>
            ))}
          </span>
        </div>
        <ol
          aria-label={labels.traceLabel.replace("{n}", String(spans.length))}
          className="flex flex-col divide-y"
        >
          {rows.map(({ span, depth }) => {
            const Icon = KIND[span.kind].icon
            const expanded = open === span.id
            const summary = labels.spanSummary
              .replace("{kind}", labels.kinds[span.kind])
              .replace("{start}", formatDuration(span.startMs, locale))
              .replace("{duration}", formatDuration(span.durationMs, locale))
            return (
              <li key={span.id} className="min-w-0">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? null : span.id)}
                  className="grid w-full min-w-0 gap-1.5 px-3 py-1.5 text-left outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset @xl:grid-cols-[minmax(10rem,16rem)_1fr] @xl:items-center @xl:gap-3"
                >
                  <span
                    className="flex min-w-0 items-center gap-1.5 text-xs"
                    style={{ paddingLeft: `${Math.min(depth, 6) * 0.75}rem` }}
                  >
                    <Icon
                      aria-hidden
                      className="size-3.5 shrink-0 text-muted-foreground"
                    />
                    <span className="min-w-0 truncate font-medium">
                      {span.name}
                    </span>
                    {span.status === "error" && (
                      <CircleAlertIcon
                        aria-hidden
                        className="size-3.5 shrink-0 text-destructive"
                      />
                    )}
                    <span className="ml-auto shrink-0 text-muted-foreground tabular-nums">
                      {formatDuration(span.durationMs, locale)}
                    </span>
                    <span className="sr-only">
                      {summary}
                      {span.status === "error" && `, ${labels.statuses.error}`}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="relative h-2.5 rounded-sm bg-muted/60"
                  >
                    <span
                      className="absolute inset-y-0 min-w-0.5 rounded-sm"
                      style={{
                        left: `${(span.startMs / total) * 100}%`,
                        width: `${(span.durationMs / total) * 100}%`,
                        background: KIND[span.kind].color,
                      }}
                    />
                  </span>
                </button>
                {expanded && (
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-1 bg-muted/30 px-3 py-2 text-xs @md:grid-cols-4">
                    <div>
                      <dt className="text-muted-foreground">
                        {labels.started}
                      </dt>
                      <dd className="tabular-nums">
                        +{formatDuration(span.startMs, locale)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">
                        {labels.duration}
                      </dt>
                      <dd className="tabular-nums">
                        {formatDuration(span.durationMs, locale)}
                      </dd>
                    </div>
                    {span.tokens && (
                      <div>
                        <dt className="text-muted-foreground">
                          {labels.tokens}
                        </dt>
                        <dd className="tabular-nums">
                          {labels.tokensValue
                            .replace(
                              "{in}",
                              formatTokens(span.tokens.in, locale)
                            )
                            .replace(
                              "{out}",
                              formatTokens(span.tokens.out, locale)
                            )}
                        </dd>
                      </div>
                    )}
                    {span.cost !== undefined && (
                      <div>
                        <dt className="text-muted-foreground">{labels.cost}</dt>
                        <dd className="tabular-nums">
                          {formatCost(span.cost, currency, locale)}
                        </dd>
                      </div>
                    )}
                    {span.detail && (
                      <div className="col-span-full">
                        <dt className="sr-only">{labels.detail}</dt>
                        <dd className="font-mono break-words">{span.detail}</dd>
                      </div>
                    )}
                  </dl>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
