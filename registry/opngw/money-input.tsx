"use client"

import * as React from "react"

import {
  currencyDigits,
  formatNumber,
  parseMoney,
  useControlled,
} from "@/components/opngw/commerce-format"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

function currencySymbol(locale: string, currency: string) {
  return (
    new Intl.NumberFormat(locale ?? "en-US", { style: "currency", currency })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value ?? currency
  )
}

/**
 * A money field in integer minor units (cents): the currency symbol as an addon, the amount
 * formatted in the locale while not focused and free to type while focused ("12,5", "1.299,00").
 * Inside a form the cents are posted under `name`. `null` is an empty field.
 */
export function MoneyInput({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  locale = "en-US",
  currency = "USD",
  min,
  max,
  name,
  id,
  placeholder,
  disabled,
  required,
  size = "default",
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  "aria-invalid": invalid,
  className,
}: {
  /** Cents; `null` when empty. Leave undefined for an uncontrolled field. */
  value?: number | null
  defaultValue?: number | null
  /** Called with the new cents when the field is left or Enter is pressed. */
  onValueChange?: (cents: number | null) => void
  /** A BCP 47 locale for the formatted amount (default `en-US`). */
  locale?: string
  /** An ISO 4217 code; sets the symbol and the number of decimals (default `USD`). */
  currency?: string
  /** The smallest allowed amount in cents; smaller input is clamped. */
  min?: number
  /** The largest allowed amount in cents; larger input is clamped. */
  max?: number
  /** Posts the cents as a hidden field under this name. */
  name?: string
  id?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  size?: "sm" | "default"
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-invalid"?: boolean
  className?: string
}) {
  const [value, setValue] = useControlled(
    valueProp,
    defaultValue,
    onValueChange
  )
  const [draft, setDraft] = React.useState<string | null>(null)
  const digits = currencyDigits(currency)
  const shown =
    value === null
      ? ""
      : formatNumber(value / 10 ** digits, locale, {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        })

  function commit(text: string) {
    let cents = parseMoney(text, currency)
    if (cents !== null && min !== undefined) cents = Math.max(min, cents)
    if (cents !== null && max !== undefined) cents = Math.min(max, cents)
    setDraft(null)
    if (cents !== value) setValue(cents)
  }

  return (
    <InputGroup
      data-slot="money-input"
      className={cn(size === "sm" && "h-7 text-sm", className)}
    >
      <InputGroupAddon aria-hidden>
        {currencySymbol(locale, currency)}
      </InputGroupAddon>
      <InputGroupInput
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={draft ?? shown}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        aria-invalid={invalid}
        className="text-right tabular-nums"
        onFocus={(event) => {
          setDraft(shown)
          event.currentTarget.select()
        }}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onBlur={(event) => commit(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit(event.currentTarget.value)
          if (event.key === "Escape") setDraft(null)
        }}
      />
      {name && <input type="hidden" name={name} value={value ?? ""} />}
    </InputGroup>
  )
}
