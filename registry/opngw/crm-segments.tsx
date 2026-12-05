"use client"

import {
  ActivityIcon,
  PlusIcon,
  SaveIcon,
  UsersIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  type CrmUser,
  fill,
  formatNumber,
  mergeLabels,
} from "@/components/opngw/crm"
import { RecordAvatar } from "@/components/opngw/crm-badges"
import {
  type CrmFilter,
  CrmFilterBuilder,
  type CrmFilterBuilderLabels,
  EMPTY_FILTER,
} from "@/components/opngw/crm-filter-builder"
import type {
  PropertyDef,
  RelationOption,
} from "@/components/opngw/crm-properties-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

/** An activity a segment can test ("opened an email", "visited the pricing page"). */
export interface SegmentEvent {
  key: string
  label: string
}

/** "Did / did not do X at least N times in the last D days." */
export interface ActivityCondition {
  id: string
  did: boolean
  event: string
  /** Minimum count when `did`. */
  count: number
  withinDays: number
}

/** A segment (list): property filters and activity conditions. */
export interface Segment {
  name: string
  /** Active lists update themselves; static lists keep their members. */
  kind: "active" | "static"
  filter: CrmFilter
  activity: ActivityCondition[]
  /** How properties and activity combine. */
  match: "all" | "any"
}

/** What the count callback returns: a number, or the number with a sample of members. */
export type SegmentCount =
  | number
  | {
      count: number
      sample?: { id: string; name: string; email?: string; subtitle?: string }[]
    }

/** The texts of the segment builder. */
export interface CrmSegmentsLabels {
  name: string
  namePlaceholder: string
  kind: string
  kinds: { active: string; static: string }
  kindHints: { active: string; static: string }
  properties: string
  activity: string
  match: string
  matchAll: string
  matchAny: string
  did: string
  didNot: string
  atLeast: string
  times: string
  inLast: string
  days: string
  event: string
  addActivity: string
  remove: string
  count: string
  /** `{count}` of `{total}`. */
  ofTotal: string
  counting: string
  sample: string
  save: string
  filter?: Partial<CrmFilterBuilderLabels>
}

export const CRM_SEGMENTS_LABELS: CrmSegmentsLabels = {
  name: "Segment name",
  namePlaceholder: "e.g. Engaged mid-market leads",
  kind: "List type",
  kinds: { active: "Active list", static: "Static list" },
  kindHints: {
    active: "Members update as records start or stop matching.",
    static: "Members are fixed when you save.",
  },
  properties: "Property filters",
  activity: "Activity",
  match: "Records must match",
  matchAll: "all conditions",
  matchAny: "any condition",
  did: "did",
  didNot: "did not",
  atLeast: "at least",
  times: "times",
  inLast: "in the last",
  days: "days",
  event: "Activity",
  addActivity: "Add activity condition",
  remove: "Remove condition",
  count: "Matching records",
  ofTotal: "{count} of {total}",
  counting: "Counting…",
  sample: "Sample",
  save: "Save segment",
}

let seq = 0

/**
 * A segment builder (HubSpot lists / Attio filters): a name and list type (active or static),
 * property filters with AND / OR groups, activity conditions ("did / did not open an email at
 * least 2 times in the last 30 days"), all-or-any matching, and a live count of the matching
 * records (with a sample) from `onCount` — called after every change, debounced, newest answer
 * wins. `onSave` gets the segment.
 *
 * Variants: `layout` "split" (builder left, count and sample right) or "stacked"; `showActivity`.
 */
export function CrmSegments({
  properties,
  events,
  defaultSegment,
  onCount,
  onSave,
  onChange,
  total,
  users = [],
  relations = [],
  layout = "split",
  showActivity = true,
  debounce = 250,
  locale = "en-US",
  labels: custom,
  className,
}: {
  properties: PropertyDef[]
  events: SegmentEvent[]
  defaultSegment?: Partial<Segment>
  /** The number of matching records (sync or async). */
  onCount: (segment: Segment) => SegmentCount | Promise<SegmentCount>
  onSave?: (segment: Segment) => void
  onChange?: (segment: Segment) => void
  /** All records, for "x of y". */
  total?: number
  users?: CrmUser[]
  relations?: RelationOption[]
  layout?: "split" | "stacked"
  showActivity?: boolean
  debounce?: number
  locale?: string
  labels?: Partial<CrmSegmentsLabels>
  className?: string
}) {
  const labels = mergeLabels(CRM_SEGMENTS_LABELS, custom)
  const [segment, setSegment] = React.useState<Segment>(() => ({
    name: "",
    kind: "active",
    filter: EMPTY_FILTER,
    activity: [],
    match: "all",
    ...defaultSegment,
  }))
  const [result, setResult] = React.useState<{
    count: number
    sample: NonNullable<Exclude<SegmentCount, number>["sample"]>
  } | null>(null)
  const [pending, setPending] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const request = React.useRef(0)

  function count(next: Segment, wait: number) {
    if (timer.current) clearTimeout(timer.current)
    setPending(true)
    const id = ++request.current
    timer.current = setTimeout(async () => {
      const r = await onCount(next)
      if (id !== request.current) return
      setResult(
        typeof r === "number"
          ? { count: r, sample: [] }
          : { count: r.count, sample: r.sample ?? [] }
      )
      setPending(false)
    }, wait)
  }

  function update(patch: Partial<Segment>) {
    const next = { ...segment, ...patch }
    setSegment(next)
    onChange?.(next)
    count(next, debounce)
  }

  // Counts once when mounted and clears the timer when unmounted.
  const mount = React.useCallback(
    (el: HTMLElement | null) => {
      if (!el) return
      count(segment, 0)
      return () => {
        if (timer.current) clearTimeout(timer.current)
        request.current++
      }
    },
    // Runs once per mount; later counts come from the change handlers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const builder = (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {labels.name}
          <Input
            value={segment.name}
            placeholder={labels.namePlaceholder}
            onChange={(e) => update({ name: e.target.value })}
          />
        </label>
        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-sm font-medium">{labels.kind}</legend>
          <div
            className="flex rounded-lg bg-muted p-0.5"
            role="radiogroup"
            aria-label={labels.kind}
          >
            {(["active", "static"] as const).map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={segment.kind === k}
                title={labels.kindHints[k]}
                onClick={() => update({ kind: k })}
                className={cn(
                  "h-7 flex-1 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  segment.kind === k
                    ? "bg-background shadow-sm"
                    : "text-muted-foreground"
                )}
              >
                {labels.kinds[k]}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <p className="-mt-2 text-xs text-muted-foreground">
        {labels.kindHints[segment.kind]}
      </p>
      {showActivity && (
        <label className="flex flex-wrap items-center gap-2 text-sm">
          {labels.match}
          <NativeSelect
            size="sm"
            value={segment.match}
            onChange={(e) => update({ match: e.target.value as "all" | "any" })}
          >
            <NativeSelectOption value="all">
              {labels.matchAll}
            </NativeSelectOption>
            <NativeSelectOption value="any">
              {labels.matchAny}
            </NativeSelectOption>
          </NativeSelect>
        </label>
      )}
      <section aria-label={labels.properties} className="flex flex-col gap-2">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold">
          <UsersIcon className="size-4" />
          {labels.properties}
        </h3>
        <CrmFilterBuilder
          properties={properties}
          value={segment.filter}
          onChange={(filter) => update({ filter })}
          users={users}
          relations={relations}
          labels={labels.filter}
        />
      </section>
      {showActivity && (
        <section aria-label={labels.activity} className="flex flex-col gap-2">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold">
            <ActivityIcon className="size-4" />
            {labels.activity}
          </h3>
          <div className="flex flex-col gap-2 rounded-xl border bg-card p-3">
            {segment.activity.map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center gap-1.5 text-sm"
                data-activity={a.id}
              >
                <NativeSelect
                  size="sm"
                  aria-label={`${labels.did} / ${labels.didNot}`}
                  value={a.did ? "did" : "not"}
                  onChange={(e) =>
                    update({
                      activity: segment.activity.map((x) =>
                        x.id === a.id
                          ? { ...x, did: e.target.value === "did" }
                          : x
                      ),
                    })
                  }
                >
                  <NativeSelectOption value="did">
                    {labels.did}
                  </NativeSelectOption>
                  <NativeSelectOption value="not">
                    {labels.didNot}
                  </NativeSelectOption>
                </NativeSelect>
                <NativeSelect
                  size="sm"
                  aria-label={labels.event}
                  value={a.event}
                  onChange={(e) =>
                    update({
                      activity: segment.activity.map((x) =>
                        x.id === a.id ? { ...x, event: e.target.value } : x
                      ),
                    })
                  }
                  className="min-w-44"
                >
                  {events.map((ev) => (
                    <NativeSelectOption key={ev.key} value={ev.key}>
                      {ev.label}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                {a.did && (
                  <>
                    <span className="text-muted-foreground">
                      {labels.atLeast}
                    </span>
                    <Input
                      type="number"
                      min={1}
                      aria-label={labels.times}
                      value={a.count}
                      onChange={(e) =>
                        update({
                          activity: segment.activity.map((x) =>
                            x.id === a.id
                              ? {
                                  ...x,
                                  count: Math.max(1, Number(e.target.value)),
                                }
                              : x
                          ),
                        })
                      }
                      className="h-7 w-16"
                    />
                    <span className="text-muted-foreground">
                      {labels.times}
                    </span>
                  </>
                )}
                <span className="text-muted-foreground">{labels.inLast}</span>
                <Input
                  type="number"
                  min={1}
                  aria-label={labels.days}
                  value={a.withinDays}
                  onChange={(e) =>
                    update({
                      activity: segment.activity.map((x) =>
                        x.id === a.id
                          ? {
                              ...x,
                              withinDays: Math.max(1, Number(e.target.value)),
                            }
                          : x
                      ),
                    })
                  }
                  className="h-7 w-16"
                />
                <span className="text-muted-foreground">{labels.days}</span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={labels.remove}
                  onClick={() =>
                    update({
                      activity: segment.activity.filter((x) => x.id !== a.id),
                    })
                  }
                >
                  <XIcon />
                </Button>
              </div>
            ))}
            <Button
              variant="ghost"
              size="sm"
              className="w-fit"
              disabled={!events.length}
              onClick={() =>
                update({
                  activity: [
                    ...segment.activity,
                    {
                      id: `act-${++seq}`,
                      did: true,
                      event: events[0]!.key,
                      count: 1,
                      withinDays: 30,
                    },
                  ],
                })
              }
            >
              <PlusIcon />
              {labels.addActivity}
            </Button>
          </div>
        </section>
      )}
    </div>
  )

  const counter = (
    <aside
      className="flex flex-col gap-3 rounded-xl border bg-card p-4"
      aria-label={labels.count}
    >
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {labels.count}
      </p>
      <p
        className="text-3xl font-semibold tabular-nums"
        aria-live="polite"
        aria-busy={pending}
      >
        {result ? formatNumber(result.count, locale) : "—"}
      </p>
      <p className="text-xs text-muted-foreground">
        {pending
          ? labels.counting
          : result && total
            ? fill(labels.ofTotal, {
                count: formatNumber(result.count, locale),
                total: formatNumber(total, locale),
              })
            : " "}
      </p>
      {result && total ? (
        <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
          <div
            className="h-full bg-primary transition-[width]"
            style={{ width: `${Math.min(1, result.count / total) * 100}%` }}
          />
        </div>
      ) : null}
      {result && result.sample.length > 0 && (
        <div className="flex flex-col gap-1.5 border-t pt-3">
          <p className="text-xs font-semibold text-muted-foreground">
            {labels.sample}
          </p>
          <ul className={cn("flex flex-col gap-1.5", pending && "opacity-50")}>
            {result.sample.slice(0, 6).map((s) => (
              <li
                key={s.id}
                className="flex min-w-0 items-center gap-2 text-sm"
              >
                <RecordAvatar
                  type="person"
                  name={s.name}
                  email={s.email}
                  size="sm"
                />
                <span className="min-w-0">
                  <span className="block truncate">{s.name}</span>
                  {s.subtitle && (
                    <span className="block truncate text-xs text-muted-foreground">
                      {s.subtitle}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {onSave && (
        <Button
          className="mt-auto"
          disabled={!segment.name.trim()}
          onClick={() => onSave(segment)}
        >
          <SaveIcon />
          {labels.save}
        </Button>
      )}
    </aside>
  )

  return (
    <section
      ref={mount}
      data-slot="crm-segments"
      className={cn(
        "grid gap-4",
        layout === "split" && "lg:grid-cols-[1fr_17rem]",
        className
      )}
    >
      {builder}
      {counter}
    </section>
  )
}

/** Whether a record's activity counts satisfy activity conditions (for mock counts and tests). */
export function matchesActivity(
  counts: (event: string, withinDays: number) => number,
  conditions: ActivityCondition[],
  match: "all" | "any" = "all"
) {
  if (!conditions.length) return true
  const test = (c: ActivityCondition) => {
    const n = counts(c.event, c.withinDays)
    return c.did ? n >= c.count : n === 0
  }
  return match === "all" ? conditions.every(test) : conditions.some(test)
}
