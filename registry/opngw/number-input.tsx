"use client"

import { MinusIcon, PlusIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

export interface NumberInputLabels {
  increase: string
  decrease: string
}

export const NUMBER_INPUT_LABELS: NumberInputLabels = {
  increase: "Increase",
  decrease: "Decrease",
}

const SIZES = {
  sm: "h-7 text-xs",
  default: "h-8 text-base md:text-sm",
  lg: "h-9 text-base md:text-sm",
} as const

/** Reads a number typed in `locale` (group separators, its decimal sign); `null` when empty or invalid. */
export function parseLocaleNumber(
  text: string,
  locale?: string
): number | null {
  const parts = new Intl.NumberFormat(locale ?? "en-US").formatToParts(12345.6)
  const group = parts.find((p) => p.type === "group")?.value ?? ","
  const decimal = parts.find((p) => p.type === "decimal")?.value ?? "."
  const plain = text
    .split(group)
    .join("")
    .replace(/[\s  ]/g, "")
    .replace(decimal, ".")
    .replace(/[−‒–]/, "-")
  if (!plain || !/^[-+]?(\d+\.?\d*|\.\d+)$/.test(plain)) return null
  return Number(plain)
}

const subscribeNever = () => () => {}

/**
 * `locale`, or the browser's language once hydrated; the server and the first client render use
 * en-US so the formatted markup matches.
 */
export function useResolvedLocale(locale?: string) {
  return React.useSyncExternalStore(
    subscribeNever,
    () => locale ?? navigator.language,
    () => locale ?? "en-US"
  )
}

/** Decimal places of a step, so 0.1 + 0.2 stays 0.3. */
function decimals(step: number) {
  const text = String(step)
  return text.includes(".") ? text.length - text.indexOf(".") - 1 : 0
}

/**
 * A number field with − and + buttons that repeat while held (pointer events), arrow keys,
 * Shift or Page Up/Down for large steps, Home and End for the bounds, min, max and step, a unit
 * suffix and display formatting with Intl. Inside a form the plain number is posted under
 * `name`.
 */
export function NumberInput({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  step = 1,
  largeStep = step * 10,
  locale: localeProp,
  format,
  unit,
  name,
  id,
  placeholder,
  disabled,
  readOnly,
  required,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  "aria-label": ariaLabel,
  size = "default",
  stepper = true,
  labels: custom,
  className,
}: {
  /** The number; `null` when empty. Leave undefined for an uncontrolled field. */
  value?: number | null
  /** The value of an uncontrolled field. */
  defaultValue?: number | null
  /** Called with the new value on every change. */
  onValueChange?: (value: number | null) => void
  /** The smallest value; typed values are clamped on blur or Enter. */
  min?: number
  /** The largest value; typed values are clamped on blur or Enter. */
  max?: number
  /** The step of the buttons and arrow keys; its decimals set the precision. */
  step?: number
  /** The step of Shift+Arrow and Page Up/Down. */
  largeStep?: number
  /** The locale of formatting and parsing (default: the browser's). */
  locale?: string
  /** Intl options of the shown number while the field is not focused. */
  format?: Intl.NumberFormatOptions
  /** A suffix such as “MB” or “req/s”, also read by screen readers. */
  unit?: string
  /** Posts the value under this name inside a form. */
  name?: string
  /** The control's id, so `<Label htmlFor>` names it. */
  id?: string
  /** Shown while the field is empty. */
  placeholder?: string
  /** Dims the control and blocks changes. */
  disabled?: boolean
  /** Shows the value without letting it change. */
  readOnly?: boolean
  /** Marks the field required; an empty value stops a form submit (native validation). */
  required?: boolean
  /** Shows the destructive border and ring, like the shadcn Input. */
  "aria-invalid"?: boolean
  /** Ids of the description and error under the field. */
  "aria-describedby"?: string
  /** Ids of the elements that name the field (set by `FormField`). */
  "aria-labelledby"?: string
  /** The accessible name when no label is tied to the field. */
  "aria-label"?: string
  /** `sm` (h-7), `default` (h-8) as the shadcn Input, or `lg` (h-9). */
  size?: keyof typeof SIZES
  /** The − and + buttons. */
  stepper?: boolean
  /** Texts; see `NUMBER_INPUT_LABELS`. */
  labels?: Partial<NumberInputLabels>
  /** Classes of the outer element. */
  className?: string
}) {
  const labels = { ...NUMBER_INPUT_LABELS, ...custom }
  const locale = useResolvedLocale(localeProp)
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp === undefined ? inner : valueProp
  const [draft, setDraft] = React.useState<string | null>(null)
  const latest = React.useRef(value)
  const hold = React.useRef<{
    timeout?: ReturnType<typeof setTimeout>
    interval?: ReturnType<typeof setInterval>
  }>({})
  const places = decimals(step)
  const cleanup = React.useCallback(
    () => () => {
      clearTimeout(hold.current.timeout)
      clearInterval(hold.current.interval)
    },
    []
  )

  const shown = (n: number) =>
    new Intl.NumberFormat(locale ?? "en-US", {
      maximumFractionDigits: Math.max(places, 20),
      ...format,
    }).format(n)
  const editable = (n: number) =>
    new Intl.NumberFormat(locale ?? "en-US", {
      useGrouping: false,
      maximumFractionDigits: 20,
    }).format(n)

  function clamp(n: number) {
    let next = Number(n.toFixed(Math.max(places, decimals(n))))
    if (min !== undefined) next = Math.max(min, next)
    if (max !== undefined) next = Math.min(max, next)
    return next
  }

  function commit(next: number | null) {
    latest.current = next
    if (valueProp === undefined) setInner(next)
    onValueChange?.(next)
  }

  function stepBy(delta: number) {
    const base = latest.current ?? min ?? 0
    const next = clamp(Number((base + delta).toFixed(places)))
    // A held button turns disabled at a bound and gets no pointer up.
    if (next === min || next === max) stop()
    if (next === latest.current) return
    commit(next)
    setDraft((d) => (d === null ? d : editable(next)))
  }

  function stop() {
    clearTimeout(hold.current.timeout)
    clearInterval(hold.current.interval)
    hold.current = {}
  }

  function start(event: React.PointerEvent<HTMLButtonElement>, delta: number) {
    if (event.button !== 0 || disabled || readOnly) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    stop()
    latest.current = draft !== null ? parseLocaleNumber(draft, locale) : value
    stepBy(delta)
    hold.current.timeout = setTimeout(() => {
      hold.current.interval = setInterval(() => stepBy(delta), 60)
    }, 400)
  }

  const atMin = min !== undefined && value !== null && value <= min
  const atMax = max !== undefined && value !== null && value >= max
  const text =
    draft ?? (value === null || Number.isNaN(value) ? "" : shown(value))

  const button = (delta: number) => {
    const up = delta > 0
    return (
      <button
        type="button"
        tabIndex={-1}
        aria-label={up ? labels.increase : labels.decrease}
        disabled={disabled || readOnly || (up ? atMax : atMin)}
        onPointerDown={(event) => start(event, delta)}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onClick={(event) => {
          // Keyboard or assistive technology clicks have no pointer down.
          if (event.detail === 0) {
            latest.current = value
            stepBy(delta)
          }
        }}
        className="flex aspect-square h-full shrink-0 items-center justify-center text-muted-foreground transition-colors outline-none select-none hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
      >
        {up ? (
          <PlusIcon className="size-3.5" />
        ) : (
          <MinusIcon className="size-3.5" />
        )}
      </button>
    )
  }

  return (
    <div
      ref={cleanup}
      data-slot="number-input"
      aria-disabled={disabled || undefined}
      className={cn(
        "flex w-full min-w-0 items-center overflow-hidden rounded-lg border border-input bg-transparent transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 aria-disabled:bg-input/50 aria-disabled:opacity-50 dark:bg-input/30 dark:aria-disabled:bg-input/80",
        invalid &&
          "border-destructive ring-3 ring-destructive/20 dark:border-destructive/50 dark:ring-destructive/40",
        SIZES[size],
        className
      )}
    >
      {stepper && <span className="h-full border-r">{button(-step)}</span>}
      <input
        id={id}
        type="text"
        inputMode={places > 0 || (min ?? -1) < 0 ? "decimal" : "numeric"}
        role="spinbutton"
        autoComplete="off"
        value={text}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        aria-valuenow={value ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={
          value === null
            ? undefined
            : `${shown(value)}${unit ? ` ${unit}` : ""}`
        }
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        aria-labelledby={labelledBy}
        aria-label={ariaLabel}
        className="h-full w-full min-w-0 flex-1 bg-transparent px-2.5 tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        onFocus={() => setDraft(value === null ? "" : editable(value))}
        onChange={(event) => {
          setDraft(event.target.value)
          const parsed = parseLocaleNumber(event.target.value, locale)
          if (event.target.value.trim() === "") commit(null)
          else if (parsed !== null) commit(parsed)
        }}
        onBlur={() => {
          if (draft !== null) {
            const parsed = parseLocaleNumber(draft, locale)
            const next = parsed === null ? null : clamp(parsed)
            if (next !== value) commit(next)
          }
          setDraft(null)
        }}
        onKeyDown={(event) => {
          if (readOnly) return
          const current =
            draft !== null ? parseLocaleNumber(draft, locale) : value
          if (event.key === "Enter") {
            const next = current === null ? null : clamp(current)
            if (next !== value) commit(next)
            setDraft(next === null ? "" : editable(next))
            return
          }
          const big = event.shiftKey ? largeStep : step
          const deltas: Record<string, number | undefined> = {
            ArrowUp: big,
            ArrowDown: -big,
            PageUp: largeStep,
            PageDown: -largeStep,
            Home: min !== undefined ? min - (current ?? 0) : undefined,
            End: max !== undefined ? max - (current ?? 0) : undefined,
          }
          const delta = deltas[event.key]
          if (delta === undefined) return
          event.preventDefault()
          latest.current = current
          stepBy(delta)
        }}
      />
      {unit && (
        <span aria-hidden className="pr-2.5 text-muted-foreground select-none">
          {unit}
        </span>
      )}
      {stepper && <span className="h-full border-l">{button(step)}</span>}
      {name && (
        <input
          type="hidden"
          name={name}
          value={value ?? ""}
          disabled={disabled}
        />
      )}
    </div>
  )
}
