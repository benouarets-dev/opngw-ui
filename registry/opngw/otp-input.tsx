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
  mode?: "numeric" | "alphanumeric"
  /** Boxes per group, with a dash between groups (e.g. 3 for “123–456”). */
  groupSize?: number
  /** Leave undefined for an uncontrolled field. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onComplete?: (code: string) => void
  name?: string
  id?: string
  disabled?: boolean
  required?: boolean
  autoFocus?: boolean
  "aria-invalid"?: boolean
  "aria-describedby"?: string
  "aria-labelledby"?: string
  "aria-label"?: string
  size?: keyof typeof SIZES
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
      containerClassName={cn("gap-2", className)}
    >
      {groups.map((slots, g) => (
        <React.Fragment key={g}>
          {g > 0 && <InputOTPSeparator className="text-muted-foreground" />}
          <InputOTPGroup>
            {slots.map((index) => (
              <InputOTPSlot
                key={index}
                index={index}
                aria-invalid={invalid || undefined}
                className={cn(
                  SIZES[size],
                  "font-medium uppercase tabular-nums"
                )}
              />
            ))}
          </InputOTPGroup>
        </React.Fragment>
      ))}
    </InputOTP>
  )
}
