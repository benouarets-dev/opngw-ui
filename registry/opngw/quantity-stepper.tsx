"use client"

import { MinusIcon, PlusIcon, Trash2Icon } from "lucide-react"

import { cn } from "@/lib/utils"

/** The texts of the quantity stepper; `{max}` is filled in. */
export interface QuantityStepperLabels {
  quantity: string
  increase: string
  decrease: string
  remove: string
  max: string
}

export const QUANTITY_STEPPER_LABELS: QuantityStepperLabels = {
  quantity: "Quantity",
  increase: "Increase quantity",
  decrease: "Decrease quantity",
  remove: "Remove",
  max: "Only {max} available",
}

const SIZES = {
  sm: { box: "h-7", button: "size-7 [&_svg]:size-3.5", input: "w-8 text-xs" },
  default: {
    box: "h-9",
    button: "size-9 [&_svg]:size-4",
    input: "w-10 text-sm",
  },
  lg: {
    box: "h-11",
    button: "size-11 [&_svg]:size-4",
    input: "w-12 text-base",
  },
} as const

/**
 * A storefront quantity field: − and + around a typed number, clamped to `min` and `max` (the
 * stock), with a hint when the stock is reached. `variant` is `default` (a bordered box), `pill`
 * (rounded, filled) or `ghost` (no border, for cart lines). With `removable`, − at the minimum
 * becomes a trash button that calls `onRemove`. Inside a form the number is posted under `name`.
 */
export function QuantityStepper({
  value,
  onValueChange,
  min = 1,
  max,
  step = 1,
  name,
  disabled,
  removable = false,
  onRemove,
  variant = "default",
  size = "default",
  showMaxHint = true,
  labels: custom,
  className,
}: {
  value: number
  onValueChange: (value: number) => void
  min?: number
  /** The most that can be ordered, e.g. the stock. */
  max?: number
  step?: number
  name?: string
  disabled?: boolean
  /** − at `min` removes the line instead of being disabled. */
  removable?: boolean
  onRemove?: () => void
  variant?: "default" | "pill" | "ghost"
  size?: keyof typeof SIZES
  /** Shows "Only N available" once `max` is reached. */
  showMaxHint?: boolean
  labels?: Partial<QuantityStepperLabels>
  className?: string
}) {
  const labels = { ...QUANTITY_STEPPER_LABELS, ...custom }
  const s = SIZES[size]
  const clamp = (n: number) =>
    Math.max(min, max === undefined ? n : Math.min(max, n))
  const atMin = value <= min
  const atMax = max !== undefined && value >= max
  const button = cn(
    "inline-flex shrink-0 items-center justify-center text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40",
    variant === "pill" ? "rounded-full" : "rounded-md",
    s.button
  )
  const removeMode = removable && atMin
  return (
    <div className={cn("inline-flex flex-col gap-1", className)}>
      <div
        role="group"
        aria-label={labels.quantity}
        data-slot="quantity-stepper"
        className={cn(
          "inline-flex items-center",
          s.box,
          variant === "default" && "rounded-lg border bg-background",
          variant === "pill" && "rounded-full bg-muted",
          disabled && "opacity-60"
        )}
      >
        <button
          type="button"
          className={cn(button, removeMode && "hover:text-destructive")}
          disabled={disabled || (atMin && !removable)}
          aria-label={removeMode ? labels.remove : labels.decrease}
          onClick={() =>
            removeMode ? onRemove?.() : onValueChange(clamp(value - step))
          }
        >
          {removeMode ? <Trash2Icon /> : <MinusIcon />}
        </button>
        <input
          type="text"
          inputMode="numeric"
          name={name}
          aria-label={labels.quantity}
          disabled={disabled}
          value={value}
          onChange={(e) => {
            const n = Number.parseInt(e.target.value.replace(/\D/g, ""), 10)
            if (Number.isFinite(n)) onValueChange(clamp(n))
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") {
              e.preventDefault()
              onValueChange(clamp(value + step))
            } else if (e.key === "ArrowDown") {
              e.preventDefault()
              onValueChange(clamp(value - step))
            }
          }}
          className={cn(
            "h-full bg-transparent text-center tabular-nums outline-none",
            s.input
          )}
        />
        <button
          type="button"
          className={button}
          disabled={disabled || atMax}
          aria-label={labels.increase}
          onClick={() => onValueChange(clamp(value + step))}
        >
          <PlusIcon />
        </button>
      </div>
      {showMaxHint && atMax && max !== undefined && (
        <p aria-live="polite" className="text-xs text-warning">
          {labels.max.replace("{max}", String(max))}
        </p>
      )}
    </div>
  )
}
