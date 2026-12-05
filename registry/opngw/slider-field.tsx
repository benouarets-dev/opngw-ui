"use client"

import * as React from "react"

import { NumberInput, useResolvedLocale } from "@/components/opngw/number-input"
import { Slider } from "@/components/ui/slider"
import { cn } from "@/lib/utils"

export interface SliderFieldLabels {
  /** The number field of a single value or of a range's end. */
  value: string
  /** The number field of a range's start. */
  start: string
  /** Between the two values of a range. */
  rangeSeparator: string
}

export const SLIDER_FIELD_LABELS: SliderFieldLabels = {
  value: "Value",
  start: "From",
  rangeSeparator: "–",
}

/** A point on the scale under the track, with an optional label. */
export type SliderMark = number | { value: number; label?: React.ReactNode }

/** The thumb is 12px and stays inside the track (edge alignment). */
function position(value: number, min: number, max: number) {
  const p = max === min ? 0 : (value - min) / (max - min)
  return `calc(6px + (100% - 12px) * ${p})`
}

/**
 * A slider for one value or a range (two values), with marks, the current value as text, number
 * fields next to it and a unit. The value is a list like the slider's: `[n]` or `[from, to]`.
 * Inside a form each value is posted under `name`.
 */
export function SliderField({
  value: valueProp,
  defaultValue,
  onValueChange,
  onValueCommitted,
  min = 0,
  max = 100,
  step = 1,
  marks,
  unit,
  locale: localeProp,
  format,
  showValue = true,
  showInputs = false,
  name,
  id,
  disabled,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  "aria-label": ariaLabel,
  labels: custom,
  className,
}: {
  /** `[n]` or `[from, to]`. Leave undefined for an uncontrolled slider. */
  value?: number[]
  /** Defaults to `[min]`; pass two numbers for a range. */
  defaultValue?: number[]
  /** Called with the new value on every change. */
  onValueChange?: (value: number[]) => void
  /** Called when dragging ends or a key changed the value. */
  onValueCommitted?: (value: number[]) => void
  /** The start of the scale. */
  min?: number
  /** The end of the scale. */
  max?: number
  /** The distance between values. */
  step?: number
  /** Points under the track, numbers or `{ value, label }`. */
  marks?: SliderMark[]
  /** A suffix such as “%” or “GB”. */
  unit?: string
  /** The locale of formatting and parsing (BCP 47, e.g. `de-DE`); the browser's by default. */
  locale?: string
  /** Intl options of the shown values. */
  format?: Intl.NumberFormatOptions
  /** The current value as text above the track. */
  showValue?: boolean
  /** Number fields next to the track. */
  showInputs?: boolean
  /** Posts the value under this name inside a form. */
  name?: string
  /** The control's id, so `<Label htmlFor>` names it. */
  id?: string
  /** Dims the control and blocks changes. */
  disabled?: boolean
  /** Shows the destructive border and ring, like the shadcn Input. */
  "aria-invalid"?: boolean
  /** Ids of the description and error under the field. */
  "aria-describedby"?: string
  /** Ids of the elements that name the field (set by `FormField`). */
  "aria-labelledby"?: string
  /** The accessible name when no label is tied to the field. */
  "aria-label"?: string
  /** Texts; see `SLIDER_FIELD_LABELS`. */
  labels?: Partial<SliderFieldLabels>
  /** Classes of the outer element. */
  className?: string
}) {
  const labels = { ...SLIDER_FIELD_LABELS, ...custom }
  const locale = useResolvedLocale(localeProp)
  const [inner, setInner] = React.useState(defaultValue ?? [min])
  const value = valueProp ?? inner
  const range = value.length > 1
  const ownLabelId = React.useId()
  const fmt = new Intl.NumberFormat(locale ?? "en-US", format)
  const text = (n: number) => `${fmt.format(n)}${unit ? ` ${unit}` : ""}`

  function change(next: number[]) {
    if (valueProp === undefined) setInner(next)
    onValueChange?.(next)
  }

  function setAt(index: number, n: number | null) {
    if (n === null) return
    const next = [...value]
    next[index] = n
    if (range) {
      if (index === 0) next[0] = Math.min(next[0], next[1])
      else next[1] = Math.max(next[0], next[1])
    }
    change(next)
    onValueCommitted?.(next)
  }

  const field = (index: number, label: string) => (
    <NumberInput
      value={value[index]}
      onValueChange={(n) => setAt(index, n)}
      min={range && index === 1 ? value[0] : min}
      max={range && index === 0 ? value[1] : max}
      step={step}
      unit={unit}
      locale={locale}
      stepper={false}
      disabled={disabled}
      aria-invalid={invalid}
      aria-label={label}
      className="w-24 shrink-0"
    />
  )

  return (
    <div
      data-slot="slider-field"
      className={cn("flex w-full flex-col gap-2", className)}
    >
      {ariaLabel && !labelledBy && (
        <span id={ownLabelId} className="sr-only">
          {ariaLabel}
        </span>
      )}
      {showValue && (
        <output
          aria-live="polite"
          className="self-end text-sm font-medium tabular-nums"
        >
          {range
            ? `${text(value[0])} ${labels.rangeSeparator} ${text(value[1])}`
            : text(value[0])}
        </output>
      )}
      <div className="flex items-center gap-3">
        {showInputs && range && field(0, labels.start)}
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <Slider
            id={id}
            value={value}
            onValueChange={(next) => change(next as number[])}
            onValueCommitted={(next) => onValueCommitted?.(next as number[])}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            locale={locale ?? "en-US"}
            format={format}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            aria-labelledby={labelledBy ?? (ariaLabel ? ownLabelId : undefined)}
            className={cn(
              "py-1.5",
              invalid && "[&_[data-slot=slider-range]]:bg-destructive"
            )}
          />
          {marks && marks.length > 0 && (
            <div
              aria-hidden
              className="relative h-5 text-xs text-muted-foreground"
            >
              {marks.map((mark) => {
                const m = typeof mark === "number" ? { value: mark } : mark
                return (
                  <span
                    key={m.value}
                    className="absolute top-0 flex -translate-x-1/2 flex-col items-center gap-0.5"
                    style={{ left: position(m.value, min, max) }}
                  >
                    <span className="h-1 w-px bg-border" />
                    <span className="tabular-nums">
                      {m.label ?? fmt.format(m.value)}
                    </span>
                  </span>
                )
              })}
            </div>
          )}
        </div>
        {showInputs && field(range ? 1 : 0, labels.value)}
      </div>
      {name &&
        value.map((n, i) => (
          <input
            key={i}
            type="hidden"
            name={name}
            value={n}
            disabled={disabled}
          />
        ))}
    </div>
  )
}
