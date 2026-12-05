"use client"

import { CalendarClockIcon } from "lucide-react"
import * as React from "react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const FIELDS = [
  { name: "minute", min: 0, max: 59 },
  { name: "hour", min: 0, max: 23 },
  { name: "day", min: 1, max: 31 },
  { name: "month", min: 1, max: 12 },
  { name: "weekday", min: 0, max: 6 },
] as const

/** The values a cron field allows, or `undefined` when it is invalid. */
function expand(
  field: string,
  min: number,
  max: number
): Set<number> | undefined {
  const values = new Set<number>()
  for (const part of field.split(",")) {
    const match = /^(\*|(\d+)(?:-(\d+))?)(?:\/(\d+))?$/.exec(part)
    if (!match) return undefined
    const step = match[4] ? Number(match[4]) : 1
    let from = min
    let to = max
    if (match[2] !== undefined) {
      from = Number(match[2])
      to = match[3] !== undefined ? Number(match[3]) : match[4] ? max : from
    }
    if (from < min || to > max || from > to || step < 1) return undefined
    for (let v = from; v <= to; v += step) values.add(v)
  }
  return values
}

/** Parses a five-field cron expression (minute hour day month weekday; 7 is Sunday too). */
export function parseCron(expression: string) {
  const parts = expression.trim().split(/\s+/)
  if (parts.length !== 5) return undefined
  const sets = parts.map((part, i) =>
    expand(
      i === 4 ? part.replace(/\b7\b/g, "0") : part,
      FIELDS[i].min,
      FIELDS[i].max
    )
  )
  if (sets.some((s) => !s)) return undefined
  const [minute, hour, day, month, weekday] = sets as Set<number>[]
  return {
    minute,
    hour,
    day,
    month,
    weekday,
    anyDay: parts[2] === "*",
    anyWeekday: parts[4] === "*",
  }
}

/** The next `count` run times after `from`, in UTC. */
export function nextRuns(expression: string, from: Date, count = 5): Date[] {
  const cron = parseCron(expression)
  if (!cron) return []
  const runs: Date[] = []
  const t = new Date(from)
  t.setUTCSeconds(0, 0)
  t.setUTCMinutes(t.getUTCMinutes() + 1)
  // At most a year of minutes; enough for any valid expression but impossible dates.
  for (let i = 0; i < 527_040 && runs.length < count; i++) {
    const dayOk = cron.day.has(t.getUTCDate())
    const weekdayOk = cron.weekday.has(t.getUTCDay())
    const dateOk =
      cron.anyDay && cron.anyWeekday
        ? true
        : cron.anyDay
          ? weekdayOk
          : cron.anyWeekday
            ? dayOk
            : dayOk || weekdayOk
    if (
      cron.month.has(t.getUTCMonth() + 1) &&
      dateOk &&
      cron.hour.has(t.getUTCHours()) &&
      cron.minute.has(t.getUTCMinutes())
    ) {
      runs.push(new Date(t))
    }
    t.setUTCMinutes(t.getUTCMinutes() + 1)
  }
  return runs
}

/** A preset schedule. */
export interface CronPreset {
  label: string
  value: string
}

export const CRON_PRESETS: CronPreset[] = [
  { label: "Every 5 minutes", value: "*/5 * * * *" },
  { label: "Hourly", value: "0 * * * *" },
  { label: "Daily at 07:00", value: "0 7 * * *" },
  { label: "Weekdays at 09:00", value: "0 9 * * 1-5" },
  { label: "Weekly on Monday", value: "0 0 * * 1" },
  { label: "Monthly on the 1st", value: "0 0 1 * *" },
]

/** The texts of the cron editor. */
export interface CronEditorLabels {
  expression: string
  fields: [string, string, string, string, string]
  invalid: string
  next: string
  utc: string
}

export const CRON_EDITOR_LABELS: CronEditorLabels = {
  expression: "Schedule (cron)",
  fields: ["minute", "hour", "day", "month", "weekday"],
  invalid: "Not a valid cron expression: five fields, e.g. 0 7 * * 1-5",
  next: "Next runs",
  utc: "UTC",
}

/**
 * A cron schedule field for jobs and triggers: presets, the five-field expression with its
 * field names under it, validation, and the next five run times (UTC, formatted with
 * `locale`). `now` fixes the reference time, so server and client render the same; it
 * defaults to the time of the first render. Posted under `name` inside a form.
 */
export function CronEditor({
  value: valueProp,
  defaultValue = "0 7 * * *",
  onValueChange,
  onChange,
  id: idProp,
  disabled,
  required,
  "aria-invalid": invalidProp,
  "aria-describedby": describedBy,
  name = "schedule",
  presets = CRON_PRESETS,
  now,
  locale = "en-US",
  labels: custom,
  className,
}: {
  /** The expression. Leave undefined for an uncontrolled field. */
  value?: string
  /** The value of an uncontrolled field. */
  defaultValue?: string
  /** Called with the expression and whether it parses, on every change. */
  onValueChange?: (expression: string, valid: boolean) => void
  /** @deprecated Use `onValueChange`; called with the same arguments. */
  onChange?: (expression: string, valid: boolean) => void
  /** The expression field's id, so an outer `<Label htmlFor>` names it. */
  id?: string
  /** Dims the presets and the field and blocks changes. */
  disabled?: boolean
  /** Marks the field required; an empty value stops a form submit (native validation). */
  required?: boolean
  /** Marks the field invalid from outside (e.g. a server error); a bad expression always does. */
  "aria-invalid"?: boolean
  /** Ids of a description or error outside the editor. */
  "aria-describedby"?: string
  /** Posts the value under this name inside a form. */
  name?: string
  /** Quick choices above the field. */
  presets?: CronPreset[]
  /** The reference time of the next runs; fix it so server and client render the same. */
  now?: Date
  /** The locale of formatting and parsing (BCP 47, e.g. `de-DE`). */
  locale?: string
  /** Texts; see `CRON_EDITOR_LABELS`. */
  labels?: Partial<CronEditorLabels>
  /** Classes of the outer element. */
  className?: string
}) {
  const labels = { ...CRON_EDITOR_LABELS, ...custom }
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp ?? inner
  const [reference] = React.useState(() => now ?? new Date())
  const ownId = React.useId()
  const id = idProp ?? ownId
  const valid = parseCron(value) !== undefined
  const runs = valid ? nextRuns(value, reference) : []
  const format = new Intl.DateTimeFormat(locale ?? "en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  })

  function change(next: string) {
    const ok = parseCron(next) !== undefined
    if (valueProp === undefined) setInner(next)
    onValueChange?.(next, ok)
    onChange?.(next, ok)
  }

  return (
    <div
      data-slot="cron-editor"
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => (
          <button
            key={preset.value}
            type="button"
            aria-pressed={value === preset.value}
            disabled={disabled}
            onClick={() => change(preset.value)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 max-sm:min-h-8",
              value === preset.value &&
                "border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className="text-sm font-medium">
          {labels.expression}
        </label>
        <Input
          id={id}
          name={name}
          value={value}
          spellCheck={false}
          autoComplete="off"
          disabled={disabled}
          required={required}
          aria-invalid={!valid || invalidProp || undefined}
          aria-describedby={[`${id}-help`, describedBy]
            .filter(Boolean)
            .join(" ")}
          className="font-mono"
          onChange={(event) => change(event.target.value)}
        />
        <p
          id={`${id}-help`}
          className={cn(
            "flex gap-3 font-mono text-[11px] text-muted-foreground",
            !valid && "font-sans text-xs text-destructive"
          )}
        >
          {valid
            ? labels.fields.map((f) => <span key={f}>{f}</span>)
            : labels.invalid}
        </p>
      </div>
      {runs.length > 0 && (
        <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/30 px-3 py-2.5">
          <p className="flex items-center gap-1.5 text-xs font-medium">
            <CalendarClockIcon
              aria-hidden
              className="size-3.5 text-muted-foreground"
            />
            {labels.next} ({labels.utc})
          </p>
          <ol className="flex flex-col gap-0.5 text-xs text-muted-foreground tabular-nums">
            {runs.map((run) => (
              <li key={run.getTime()}>
                <time dateTime={run.toISOString()}>{format.format(run)}</time>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
