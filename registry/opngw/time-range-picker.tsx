"use client"

import { CalendarIcon } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/** A preset: its value (e.g. "24h") and its button text. */
export interface TimeRangePreset {
  value: string
  label: string
  /** Length of the range in milliseconds, for `parseTimeRange`. */
  ms: number
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export const TIME_RANGE_PRESETS: TimeRangePreset[] = [
  { value: "15m", label: "15m", ms: 15 * MINUTE },
  { value: "1h", label: "1h", ms: HOUR },
  { value: "24h", label: "24h", ms: DAY },
  { value: "7d", label: "7d", ms: 7 * DAY },
  { value: "30d", label: "30d", ms: 30 * DAY },
]

/** The texts of the time range picker. */
export interface TimeRangePickerLabels {
  label: string
  custom: string
  from: string
  to: string
  apply: string
  /** Shown when `to` is not after `from`. */
  invalid: string
}

export const TIME_RANGE_PICKER_LABELS: TimeRangePickerLabels = {
  label: "Time range",
  custom: "Custom",
  from: "From",
  to: "To",
  apply: "Apply",
  invalid: "The end must be after the start.",
}

/** The separator of a custom range's value: `2026-01-01T00:00..2026-01-02T00:00`. */
const SEP = ".."

/** The value of a custom range from two `datetime-local` strings. */
export function customTimeRange(from: string, to: string) {
  return `${from}${SEP}${to}`
}

/**
 * The start and end of a range value: a preset counts back from `now`, a custom range is read
 * from its two `datetime-local` strings (local time). `null` for an unknown value. Use it on the
 * server to turn the URL parameter into a query window.
 */
export function parseTimeRange(
  value: string,
  now = Date.now(),
  presets: TimeRangePreset[] = TIME_RANGE_PRESETS
): { from: Date; to: Date } | null {
  const preset = presets.find((p) => p.value === value)
  if (preset) return { from: new Date(now - preset.ms), to: new Date(now) }
  const [from, to] = value.split(SEP)
  if (!from || !to) return null
  const a = new Date(from)
  const b = new Date(to)
  return Number.isNaN(a.getTime()) || Number.isNaN(b.getTime()) || b <= a
    ? null
    : { from: a, to: b }
}

const short = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

/**
 * Picks the time window of a dashboard: segmented presets (15m, 1h, 24h, 7d, 30d by default) and
 * a "Custom" popover with start and end. The value is one string, a preset like `24h` or a custom
 * `from..to`, so it fits a URL parameter: either controlled with `onValueChange`, or as links
 * with `href` (each preset and the custom "Apply" link to `href(value)`, `linkAs` for a framework
 * link). `parseTimeRange` turns the value into dates.
 */
export function TimeRangePicker({
  value,
  onValueChange,
  href,
  linkAs: LinkAs = "a",
  presets = TIME_RANGE_PRESETS,
  custom = true,
  formatRange = (from, to) => `${short.format(from)} – ${short.format(to)}`,
  labels: customLabels,
  className,
}: {
  value: string
  onValueChange?: (value: string) => void
  /** The link of a value, e.g. `(v) => "?range=" + v`. */
  href?: (value: string) => string
  linkAs?: React.ElementType
  presets?: TimeRangePreset[]
  /** Offer the custom range popover. */
  custom?: boolean
  /** The trigger text of a custom range. */
  formatRange?: (from: Date, to: Date) => string
  labels?: Partial<TimeRangePickerLabels>
  className?: string
}) {
  const labels = { ...TIME_RANGE_PICKER_LABELS, ...customLabels }
  const isPreset = presets.some((p) => p.value === value)
  const range = isPreset ? null : parseTimeRange(value, 0, presets)
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const [from, setFrom] = React.useState("")
  const [to, setTo] = React.useState("")
  const valid = !!from && !!to && from < to
  const next = customTimeRange(from, to)
  const item = (selected: boolean) =>
    cn(
      "h-7 rounded-md px-2.5 text-xs font-medium",
      selected
        ? "bg-background text-foreground shadow-xs ring-1 ring-foreground/10 hover:bg-background"
        : "text-muted-foreground hover:text-foreground"
    )
  return (
    <div
      data-slot="time-range-picker"
      role="group"
      aria-label={labels.label}
      className={cn(
        "inline-flex flex-wrap items-center gap-0.5 rounded-lg bg-muted p-0.5",
        className
      )}
    >
      {presets.map((p) => {
        const selected = p.value === value
        return href ? (
          <Button
            key={p.value}
            variant="ghost"
            size="sm"
            nativeButton={false}
            aria-current={selected ? "true" : undefined}
            className={item(selected)}
            render={<LinkAs href={href(p.value)} />}
          >
            {p.label}
          </Button>
        ) : (
          <Button
            key={p.value}
            type="button"
            variant="ghost"
            size="sm"
            aria-pressed={selected}
            className={item(selected)}
            onClick={() => onValueChange?.(p.value)}
          >
            {p.label}
          </Button>
        )
      })}
      {custom && (
        <Popover
          open={open}
          onOpenChange={(next) => {
            if (next) {
              const [a = "", b = ""] = isPreset ? [] : value.split(SEP)
              setFrom(a)
              setTo(b)
            }
            setOpen(next)
          }}
        >
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-pressed={!isPreset}
                className={item(!isPreset)}
              />
            }
          >
            <CalendarIcon aria-hidden />
            {range ? formatRange(range.from, range.to) : labels.custom}
          </PopoverTrigger>
          <PopoverContent align="end" className="w-auto">
            <form
              className="flex flex-col gap-3"
              onSubmit={(event) => {
                event.preventDefault()
                if (!valid) return
                onValueChange?.(next)
                setOpen(false)
              }}
            >
              <div className="grid gap-1.5">
                <Label htmlFor={`${id}-from`}>{labels.from}</Label>
                <Input
                  id={`${id}-from`}
                  type="datetime-local"
                  value={from}
                  onChange={(event) => setFrom(event.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor={`${id}-to`}>{labels.to}</Label>
                <Input
                  id={`${id}-to`}
                  type="datetime-local"
                  value={to}
                  aria-invalid={!!from && !!to && !valid}
                  onChange={(event) => setTo(event.target.value)}
                />
              </div>
              {from && to && !valid && (
                <p role="alert" className="text-xs text-destructive">
                  {labels.invalid}
                </p>
              )}
              {href && !onValueChange ? (
                <Button
                  nativeButton={false}
                  size="sm"
                  aria-disabled={!valid}
                  className={cn(!valid && "pointer-events-none opacity-50")}
                  render={<LinkAs href={valid ? href(next) : "#"} />}
                  onClick={() => setOpen(false)}
                >
                  {labels.apply}
                </Button>
              ) : (
                <Button type="submit" size="sm" disabled={!valid}>
                  {labels.apply}
                </Button>
              )}
            </form>
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}
