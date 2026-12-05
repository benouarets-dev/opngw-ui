"use client"

import * as React from "react"

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { cn } from "@/lib/utils"

const PATTERNS = {
  numeric: "^\\d+$",
  alphanumeric: "^[a-zA-Z0-9]+$",
} as const

const SIZES = {
  sm: "size-7 text-sm",
  default: "size-9 text-base",
  lg: "size-11 text-lg",
} as const

/**
 * A one-time code in single boxes: typing moves to the next box, pasting fills them all, and the
 * browser can offer a code from SMS (`autocomplete="one-time-code"`). Numeric or alphanumeric
 * (upper-cased); `onComplete` runs once every box is filled.
 */
export function OtpInput({
  length = 6,
  mode = "numeric",
  groupSize,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onComplete,
  name,
  id,
  disabled,
  required,
  autoFocus,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  "aria-label": ariaLabel,
  size = "default",
  className,
}: {
  /** The number of boxes. */
  length?: number
  /** Digits only, or letters and digits (upper-cased). */
  mode?: "numeric" | "alphanumeric"
  /** Boxes per group, with a dash between groups (e.g. 3 for “123–456”). */
  groupSize?: number
  /** Leave undefined for an uncontrolled field. */
  value?: string
  /** The value of an uncontrolled field. */
  defaultValue?: string
  /** Called with the new value on every change. */
  onValueChange?: (value: string) => void
  /** Called with the code once every box is filled. */
  onComplete?: (code: string) => void
  /** Posts the value under this name inside a form. */
  name?: string
  /** The control's id, so `<Label htmlFor>` names it. */
  id?: string
  /** Dims the control and blocks changes. */
  disabled?: boolean
  /** Marks the field required; an empty value stops a form submit (native validation). */
  required?: boolean
  /** Focuses the field on mount. */
  autoFocus?: boolean
  /** Shows the destructive border and ring, like the shadcn Input. */
  "aria-invalid"?: boolean
  /** Ids of the description and error under the field. */
  "aria-describedby"?: string
  /** Ids of the elements that name the field (set by `FormField`). */
  "aria-labelledby"?: string
  /** The accessible name when no label is tied to the field. */
  "aria-label"?: string
  /** Box size: `sm` (28px), `default` (36px) or `lg` (44px). */
  size?: keyof typeof SIZES
  /** Classes of the outer element. */
  className?: string
}) {
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp ?? inner
  const per = groupSize && groupSize > 0 ? groupSize : length
  const groups = Array.from({ length: Math.ceil(length / per) }, (_, g) =>
    Array.from(
      { length: Math.min(per, length - g * per) },
      (_, i) => g * per + i
    )
  )
  return (
    <InputOTP
      data-slot="otp-input"
      id={id}
      name={name}
      maxLength={length}
      value={value}
      pattern={PATTERNS[mode]}
      inputMode={mode === "numeric" ? "numeric" : "text"}
      autoComplete="one-time-code"
      pasteTransformer={(text) =>
        text.replace(/[\s-]/g, "").toUpperCase().slice(0, length)
      }
      onChange={(next) => {
        const code = next.toUpperCase()
        if (valueProp === undefined) setInner(code)
        onValueChange?.(code)
      }}
      onComplete={(code: string) => onComplete?.(code.toUpperCase())}
      disabled={disabled}
      required={required}
      autoFocus={autoFocus}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      aria-labelledby={labelledBy}
      aria-label={ariaLabel}
      containerClassName={cn("max-w-full gap-2", className)}
    >
      {groups.map((slots, g) => (
        <React.Fragment key={g}>
          {g > 0 && <InputOTPSeparator className="text-muted-foreground" />}
          {/* Narrow places: the boxes get narrower instead of overflowing. */}
          <InputOTPGroup className="min-w-0">
            {slots.map((index) => (
              <InputOTPSlot
                key={index}
                index={index}
                aria-invalid={invalid || undefined}
                className={cn(
                  SIZES[size],
                  "min-w-0 font-medium uppercase tabular-nums"
                )}
              />
            ))}
          </InputOTPGroup>
        </React.Fragment>
      ))}
    </InputOTP>
  )
}
