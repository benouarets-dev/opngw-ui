"use client"

import { StarIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

export interface RatingLabels {
  /** The name of one star; `{value}` and `{max}`. */
  star: string
}

export const RATING_LABELS: RatingLabels = {
  star: "{value} of {max} stars",
}

const SIZES = {
  sm: "size-4",
  default: "size-5",
  lg: "size-6",
} as const

/**
 * Stars as a radio group: click or hover to preview, arrow keys, Home and End to change, choosing
 * the current value again clears it (`clearable`). `readOnly` shows a value, half stars included.
 * Inside a form the value is posted under `name`.
 */
export function Rating({
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  max = 5,
  name,
  id,
  required,
  disabled,
  readOnly,
  clearable = true,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  "aria-label": ariaLabel,
  size = "default",
  labels: custom,
  className,
}: {
  /** 0 for none. Leave undefined for an uncontrolled rating. */
  value?: number
  /** The value of an uncontrolled field. */
  defaultValue?: number
  /** Called with the new value on every change. */
  onValueChange?: (value: number) => void
  /** The number of stars. */
  max?: number
  /** Posts the value under this name inside a form. */
  name?: string
  /** The group's id, the target of `<Label htmlFor>` (pair it with `aria-labelledby`). */
  id?: string
  /** Stops a form submit while no star is chosen (native validation); sets `aria-required`. */
  required?: boolean
  /** Dims the control and blocks changes. */
  disabled?: boolean
  /** Shows the value without letting it change. */
  readOnly?: boolean
  /** Choosing the current value again sets 0. */
  clearable?: boolean
  /** Shows the destructive border and ring, like the shadcn Input. */
  "aria-invalid"?: boolean
  /** Ids of the description and error under the field. */
  "aria-describedby"?: string
  /** Ids of the elements that name the field (set by `FormField`). */
  "aria-labelledby"?: string
  /** The accessible name when no label is tied to the field. */
  "aria-label"?: string
  /** Star size: `sm` (16px), `default` (20px) or `lg` (24px). */
  size?: keyof typeof SIZES
  /** Texts; see `RATING_LABELS`. */
  labels?: Partial<RatingLabels>
  /** Classes of the outer element. */
  className?: string
}) {
  const labels = { ...RATING_LABELS, ...custom }
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp ?? inner
  const [hover, setHover] = React.useState<number>()
  const shown = hover ?? value
  const interactive = !disabled && !readOnly
  const focusTarget = Math.max(1, Math.round(value))

  function set(next: number) {
    if (!interactive) return
    const clamped = Math.max(0, Math.min(max, next))
    if (valueProp === undefined) setInner(clamped)
    onValueChange?.(clamped)
  }

  function focusStar(group: HTMLElement, star: number) {
    group
      .querySelector<HTMLElement>(`[data-star="${Math.max(1, star)}"]`)
      ?.focus()
  }

  const name_ = (star: number) =>
    labels.star.replace("{value}", String(star)).replace("{max}", String(max))

  if (readOnly) {
    return (
      <span
        role="img"
        aria-label={name_(value)}
        data-slot="rating"
        className={cn("inline-flex items-center gap-0.5", className)}
      >
        {Array.from({ length: max }, (_, i) => {
          const fill = Math.max(0, Math.min(1, value - i))
          return (
            <span key={i} className="relative">
              <StarIcon
                aria-hidden
                className={cn(SIZES[size], "text-muted-foreground/40")}
              />
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <StarIcon
                  aria-hidden
                  className={cn(SIZES[size], "fill-primary text-primary")}
                />
              </span>
            </span>
          )
        })}
        {name && <input type="hidden" name={name} value={value} />}
      </span>
    )
  }

  return (
    <div
      id={id}
      role="radiogroup"
      data-slot="rating"
      aria-required={required || undefined}
      aria-disabled={disabled || undefined}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      aria-labelledby={labelledBy}
      aria-label={ariaLabel}
      className={cn(
        "relative inline-flex items-center gap-0.5 rounded-md aria-disabled:opacity-50",
        invalid && "ring-2 ring-destructive/40",
        className
      )}
      onPointerLeave={() => setHover(undefined)}
      onKeyDown={(event) => {
        const steps: Record<string, number | undefined> = {
          ArrowRight: value + 1,
          ArrowUp: value + 1,
          ArrowLeft: value - 1,
          ArrowDown: value - 1,
          Home: clearable ? 0 : 1,
          End: max,
        }
        const next = steps[event.key]
        if (next === undefined || !interactive) return
        event.preventDefault()
        const clamped = Math.max(clearable ? 0 : 1, Math.min(max, next))
        set(clamped)
        focusStar(event.currentTarget, clamped)
      }}
    >
      {Array.from({ length: max }, (_, i) => {
        const star = i + 1
        const on = star <= shown
        return (
          <button
            key={star}
            type="button"
            role="radio"
            data-star={star}
            aria-checked={Math.round(value) === star}
            aria-label={name_(star)}
            tabIndex={star === focusTarget ? 0 : -1}
            disabled={disabled}
            onPointerEnter={() => interactive && setHover(star)}
            onClick={() => set(clearable && value === star ? 0 : star)}
            className="rounded-sm p-0.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed max-sm:p-1.5"
          >
            <StarIcon
              aria-hidden
              className={cn(
                SIZES[size],
                "transition-colors",
                on ? "fill-primary text-primary" : "text-muted-foreground/40",
                hover !== undefined && on && "fill-primary/70"
              )}
            />
          </button>
        )
      })}
      {name && (
        <input type="hidden" name={name} value={value} disabled={disabled} />
      )}
      {required && !disabled && value === 0 && (
        // Invalid while no star is chosen; its focus goes to the first star.
        <input
          aria-hidden
          tabIndex={-1}
          required
          value=""
          onChange={() => {}}
          onFocus={(event) =>
            event.currentTarget.parentElement
              ?.querySelector<HTMLElement>('[data-star="1"]')
              ?.focus()
          }
          className="pointer-events-none absolute bottom-0 left-2 size-px opacity-0"
        />
      )}
    </div>
  )
}
