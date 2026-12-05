"use client"

import {
  ArrowDownIcon,
  ArrowUpIcon,
  FileTextIcon,
  MousePointerClickIcon,
  PlusIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { fillLabel, formatDuration } from "@/components/opngw/analytics-format"
import { FunnelChart } from "@/components/opngw/funnel-chart"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

/** One step of a funnel definition: a page view or a custom event, in order. */
export interface FunnelDefinitionStep {
  key: string
  kind: "page" | "event"
  /** The page path or event name. */
  match: string
  /** Shown instead of `match`. */
  label?: string
}

/** The measured result of a step, computed by the parent for the current steps and filters. */
export interface FunnelStepResult {
  key: string
  /** Visitors who reached this step after all previous ones, in order. */
  visitors: number
  /** Median seconds from the previous step. */
  medianSeconds?: number
}

/** The texts of the funnel analysis. */
export interface FunnelAnalysisLabels {
  steps: string
  addStep: string
  removeStep: string
  moveUp: string
  moveDown: string
  page: string
  event: string
  kind: string
  match: string
  /** `{n}` in a step's accessible name. */
  step: string
  overall: string
  /** `{from}` → `{to}` under the overall rate. */
  overallHint: string
  table: string
  visitors: string
  conversion: string
  dropOff: string
  time: string
  empty: string
  fromPrevious: string
  ofFirst: string
}

export const FUNNEL_ANALYSIS_LABELS: FunnelAnalysisLabels = {
  steps: "Steps",
  addStep: "Add step",
  removeStep: "Remove step",
  moveUp: "Move up",
  moveDown: "Move down",
  page: "Page",
  event: "Event",
  kind: "Kind",
  match: "Path or event name",
  step: "Step {n}",
  overall: "Overall conversion",
  overallHint: "{from} → {to}",
  table: "Funnel steps",
  visitors: "Visitors",
  conversion: "Conversion",
  dropOff: "Drop-off",
  time: "Time from previous",
  empty: "Add at least two steps.",
  fromPrevious: "{share} from previous",
  ofFirst: "{share} of total",
}

let nextId = 0

/**
 * A funnel analysis: build the funnel from ordered steps (a page or a custom event each; add,
 * remove, reorder, with suggestions), then read it as bars (the funnel chart) and as a table with
 * visitors, conversion and drop-off per step and the median time between steps. Prop-driven: the
 * parent computes `results` for the steps it gets through `onStepsChange`.
 */
export function FunnelAnalysis({
  steps,
  onStepsChange,
  results,
  suggestions,
  maxSteps = 8,
  locale = "en-US",
  labels: custom,
  className,
}: {
  steps: FunnelDefinitionStep[]
  /** Makes the steps editable. */
  onStepsChange?: (steps: FunnelDefinitionStep[]) => void
  results: FunnelStepResult[]
  /** Known pages and events for the step fields. */
  suggestions?: { page?: string[]; event?: string[] }
  maxSteps?: number
  locale?: string
  labels?: Partial<FunnelAnalysisLabels>
  className?: string
}) {
  const labels = { ...FUNNEL_ANALYSIS_LABELS, ...custom }
  const id = React.useId()
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const percent = new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
    maximumFractionDigits: 1,
  })
  const byKey = new Map(results.map((r) => [r.key, r]))
  const rows = steps.map((s) => ({
    step: s,
    result: byKey.get(s.key) ?? { key: s.key, visitors: 0 },
  }))
  const name = (s: FunnelDefinitionStep) => s.label ?? s.match
  const first = rows[0]?.result.visitors ?? 0
  const last = rows[rows.length - 1]?.result.visitors ?? 0
  const update = (i: number, patch: Partial<FunnelDefinitionStep>) =>
    onStepsChange?.(
      steps.map((s, j) =>
        j === i
          ? { ...s, ...patch, label: patch.match ? undefined : s.label }
          : s
      )
    )
  const move = (i: number, by: number) => {
    const next = [...steps]
    const [s] = next.splice(i, 1)
    next.splice(i + by, 0, s)
    onStepsChange?.(next)
  }

  return (
    <div
      data-slot="funnel-analysis"
      className={cn(
        "grid gap-4",
        onStepsChange && "lg:grid-cols-[24rem_minmax(0,1fr)]",
        className
      )}
    >
      {onStepsChange && (
        <Card className="gap-3 px-4 py-4">
          <h3 className="text-sm font-medium">{labels.steps}</h3>
          <ol className="grid gap-2">
            {steps.map((s, i) => (
              <li
                key={s.key}
                aria-label={fillLabel(labels.step, { n: i + 1 })}
                className="grid grid-cols-[1rem_5.5rem_minmax(0,1fr)_auto] items-center gap-1.5"
              >
                <span className="text-xs text-muted-foreground tabular-nums">
                  {i + 1}
                </span>
                <NativeSelect
                  size="sm"
                  aria-label={labels.kind}
                  className="w-full"
                  value={s.kind}
                  onChange={(e) =>
                    update(i, {
                      kind: e.target.value as FunnelDefinitionStep["kind"],
                    })
                  }
                >
                  <NativeSelectOption value="page">
                    {labels.page}
                  </NativeSelectOption>
                  <NativeSelectOption value="event">
                    {labels.event}
                  </NativeSelectOption>
                </NativeSelect>
                <Input
                  aria-label={labels.match}
                  value={s.match}
                  list={`${id}-${s.kind}`}
                  onChange={(e) => update(i, { match: e.target.value })}
                  className="h-7 font-mono text-xs"
                />
                <span className="flex">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={labels.moveUp}
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUpIcon />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={labels.moveDown}
                    disabled={i === steps.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDownIcon />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={labels.removeStep}
                    disabled={steps.length <= 2}
                    onClick={() =>
                      onStepsChange(steps.filter((_, j) => j !== i))
                    }
                  >
                    <XIcon />
                  </Button>
                </span>
              </li>
            ))}
          </ol>
          {(["page", "event"] as const).map((k) => (
            <datalist key={k} id={`${id}-${k}`}>
              {(suggestions?.[k] ?? []).map((v) => (
                <option key={v} value={v} />
              ))}
            </datalist>
          ))}
          <Button
            variant="outline"
            size="sm"
            className="w-fit"
            disabled={steps.length >= maxSteps}
            onClick={() =>
              onStepsChange([
                ...steps,
                {
                  key: `step-${Date.now().toString(36)}-${nextId++}`,
                  kind: "page",
                  match: "/",
                },
              ])
            }
          >
            <PlusIcon />
            {labels.addStep}
          </Button>
        </Card>
      )}
      <Card className="gap-5 px-4 py-4">
        {steps.length < 2 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {labels.empty}
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline gap-x-3">
              <span className="text-sm text-muted-foreground">
                {labels.overall}
              </span>
              <span className="text-2xl font-semibold tabular-nums">
                {percent.format(first ? last / first : 0)}
              </span>
              <span className="text-xs text-muted-foreground">
                {fillLabel(labels.overallHint, {
                  from: number.format(first),
                  to: number.format(last),
                })}
              </span>
            </div>
            <FunnelChart
              steps={rows.map((r) => ({
                key: r.step.key,
                label: name(r.step),
                value: r.result.visitors,
              }))}
              formatValue={(v) => number.format(v)}
              labels={{
                fromPrevious: labels.fromPrevious,
                ofFirst: labels.ofFirst,
              }}
            />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[30rem] text-sm">
                <caption className="sr-only">{labels.table}</caption>
                <thead>
                  <tr className="border-b text-xs text-muted-foreground">
                    <th
                      scope="col"
                      className="w-2/5 py-1.5 text-left font-normal"
                    >
                      {labels.steps}
                    </th>
                    <th scope="col" className="py-1.5 text-right font-normal">
                      {labels.visitors}
                    </th>
                    <th scope="col" className="py-1.5 text-right font-normal">
                      {labels.conversion}
                    </th>
                    <th scope="col" className="py-1.5 text-right font-normal">
                      {labels.dropOff}
                    </th>
                    <th scope="col" className="py-1.5 text-right font-normal">
                      {labels.time}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ step, result }, i) => {
                    const prev = rows[i - 1]?.result.visitors
                    const Icon =
                      step.kind === "event"
                        ? MousePointerClickIcon
                        : FileTextIcon
                    return (
                      <tr key={step.key} className="border-b last:border-b-0">
                        <th
                          scope="row"
                          className="max-w-0 py-1.5 text-left font-normal"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span className="w-4 text-xs text-muted-foreground tabular-nums">
                              {i + 1}
                            </span>
                            <Icon
                              aria-hidden
                              className="size-3.5 shrink-0 text-muted-foreground"
                            />
                            <span className="truncate font-mono text-xs">
                              {name(step)}
                            </span>
                          </span>
                        </th>
                        <td className="py-1.5 text-right font-medium tabular-nums">
                          {number.format(result.visitors)}
                        </td>
                        <td className="py-1.5 text-right tabular-nums">
                          {prev === undefined
                            ? "–"
                            : percent.format(prev ? result.visitors / prev : 0)}
                        </td>
                        <td className="py-1.5 text-right text-muted-foreground tabular-nums">
                          {prev === undefined
                            ? "–"
                            : `${number.format(Math.max(0, prev - result.visitors))} (${percent.format(prev ? 1 - result.visitors / prev : 0)})`}
                        </td>
                        <td className="py-1.5 text-right text-muted-foreground tabular-nums">
                          {result.medianSeconds === undefined || i === 0
                            ? "–"
                            : formatDuration(result.medianSeconds)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
