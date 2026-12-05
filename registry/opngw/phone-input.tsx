"use client"

import * as React from "react"

import {
  FIELD_SIZES,
  SELECT_BOX_LABELS,
  SelectBox,
} from "@/components/opngw/select-box"
import { cn } from "@/lib/utils"

/** A country of the phone input: ISO code, name, calling code and the national number length. */
export interface PhoneCountry {
  /** ISO 3166-1 alpha-2, also the flag. */
  code: string
  name: string
  /** The calling code without “+”. */
  dial: string
  /** The digits of a national number without the trunk prefix, shortest and longest. */
  min: number
  max: number
  /** Keeps a leading 0 of the national number (Italy). */
  keepZero?: boolean
}

/** Common countries with simple length hints (no full numbering plan). */
export const PHONE_COUNTRIES: PhoneCountry[] = [
  { code: "AR", name: "Argentina", dial: "54", min: 10, max: 11 },
  { code: "AT", name: "Austria", dial: "43", min: 4, max: 13 },
  { code: "AU", name: "Australia", dial: "61", min: 9, max: 9 },
  { code: "BE", name: "Belgium", dial: "32", min: 8, max: 9 },
  { code: "BR", name: "Brazil", dial: "55", min: 10, max: 11 },
  { code: "CA", name: "Canada", dial: "1", min: 10, max: 10 },
  { code: "CH", name: "Switzerland", dial: "41", min: 9, max: 9 },
  { code: "CN", name: "China", dial: "86", min: 11, max: 11 },
  { code: "CZ", name: "Czechia", dial: "420", min: 9, max: 9 },
  { code: "DE", name: "Germany", dial: "49", min: 6, max: 13 },
  { code: "DK", name: "Denmark", dial: "45", min: 8, max: 8 },
  { code: "EG", name: "Egypt", dial: "20", min: 9, max: 10 },
  { code: "ES", name: "Spain", dial: "34", min: 9, max: 9 },
  { code: "FI", name: "Finland", dial: "358", min: 6, max: 11 },
  { code: "FR", name: "France", dial: "33", min: 9, max: 9 },
  { code: "GB", name: "United Kingdom", dial: "44", min: 10, max: 10 },
  { code: "GR", name: "Greece", dial: "30", min: 10, max: 10 },
  { code: "HU", name: "Hungary", dial: "36", min: 8, max: 9 },
  { code: "IE", name: "Ireland", dial: "353", min: 7, max: 9 },
  { code: "IL", name: "Israel", dial: "972", min: 8, max: 9 },
  { code: "IN", name: "India", dial: "91", min: 10, max: 10 },
  { code: "IT", name: "Italy", dial: "39", min: 6, max: 11, keepZero: true },
  { code: "JP", name: "Japan", dial: "81", min: 9, max: 10 },
  { code: "KR", name: "South Korea", dial: "82", min: 8, max: 10 },
  { code: "LU", name: "Luxembourg", dial: "352", min: 6, max: 11 },
  { code: "MA", name: "Morocco", dial: "212", min: 9, max: 9 },
  { code: "MX", name: "Mexico", dial: "52", min: 10, max: 10 },
  { code: "NL", name: "Netherlands", dial: "31", min: 9, max: 9 },
  { code: "NO", name: "Norway", dial: "47", min: 8, max: 8 },
  { code: "NZ", name: "New Zealand", dial: "64", min: 8, max: 10 },
  { code: "PL", name: "Poland", dial: "48", min: 9, max: 9 },
  { code: "PT", name: "Portugal", dial: "351", min: 9, max: 9 },
  { code: "RO", name: "Romania", dial: "40", min: 9, max: 9 },
  { code: "SE", name: "Sweden", dial: "46", min: 7, max: 10 },
  { code: "SG", name: "Singapore", dial: "65", min: 8, max: 8 },
  { code: "TR", name: "Türkiye", dial: "90", min: 10, max: 10 },
  { code: "UA", name: "Ukraine", dial: "380", min: 9, max: 9 },
  { code: "US", name: "United States", dial: "1", min: 10, max: 10 },
  { code: "ZA", name: "South Africa", dial: "27", min: 9, max: 9 },
]

export interface PhoneInputLabels {
  country: string
  search: string
  empty: string
  number: string
  /** Under a number of the wrong length; `{min}`, `{max}` and `{country}`. */
  length: string
}

export const PHONE_INPUT_LABELS: PhoneInputLabels = {
  country: "Country",
  search: "Search countries…",
  empty: "No country found.",
  number: "Phone number",
  length: "Numbers in {country} have {min}–{max} digits.",
}

/** The flag emoji of an ISO 3166-1 alpha-2 code. */
export function flagEmoji(code: string) {
  return String.fromCodePoint(
    ...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)
  )
}

/** The country and national digits of an E.164 number, preferring `preferred` on a shared code. */
export function parseE164(
  value: string,
  countries: PhoneCountry[] = PHONE_COUNTRIES,
  preferred?: string
) {
  const digits = value.replace(/\D/g, "")
  if (!value.trim().startsWith("+") || !digits) return undefined
  const matches = countries
    .filter((c) => digits.startsWith(c.dial))
    .sort((a, b) => b.dial.length - a.dial.length)
  const country =
    matches.find((c) => c.code === preferred && c.dial === matches[0]?.dial) ??
    matches[0]
  if (!country) return undefined
  return { country, national: digits.slice(country.dial.length) }
}

/** National digits as E.164 for a country; the trunk 0 is dropped unless the country keeps it. */
function toE164(country: PhoneCountry, text: string) {
  let national = text.replace(/\D/g, "")
  if (!country.keepZero) national = national.replace(/^0/, "")
  return national ? `+${country.dial}${national}` : ""
}

/**
 * A phone number: a searchable country select (flag, name, calling code) and the number, posted
 * as E.164 (`+4915112345678`) under `name`. Pasting an international number picks its country;
 * a number of the wrong length shows a simple per-country hint.
 */
export function PhoneInput({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  defaultCountry = "DE",
  countries = PHONE_COUNTRIES,
  name,
  id,
  disabled,
  required,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  "aria-label": ariaLabel,
  size = "default",
  labels: custom,
  className,
}: {
  /** The number in E.164; empty for none. Leave undefined for an uncontrolled field. */
  value?: string
  /** The value of an uncontrolled field. */
  defaultValue?: string
  /** Called with the new value on every change. */
  onValueChange?: (
    value: string,
    details: { country: PhoneCountry; valid: boolean }
  ) => void
  /** The ISO code used when the value does not name a country. */
  defaultCountry?: string
  /** The countries of the select; see `PHONE_COUNTRIES`. */
  countries?: PhoneCountry[]
  /** Posts the value under this name inside a form. */
  name?: string
  /** The control's id, so `<Label htmlFor>` names it. */
  id?: string
  /** Dims the control and blocks changes. */
  disabled?: boolean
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
  size?: keyof typeof FIELD_SIZES
  /** Texts; see `PHONE_INPUT_LABELS`. */
  labels?: Partial<PhoneInputLabels>
  /** Classes of the outer element. */
  className?: string
}) {
  const labels = { ...PHONE_INPUT_LABELS, ...custom }
  const initial = parseE164(
    valueProp ?? defaultValue,
    countries,
    defaultCountry
  )
  const [code, setCode] = React.useState(
    initial?.country.code ?? defaultCountry
  )
  const [text, setText] = React.useState(initial?.national ?? "")
  const [touched, setTouched] = React.useState(false)
  const hintId = React.useId()

  const country =
    countries.find((c) => c.code === code) ?? countries[0] ?? PHONE_COUNTRIES[0]
  // A controlled value that differs from what was typed wins.
  const parsed =
    valueProp !== undefined ? parseE164(valueProp, countries, code) : undefined
  const shownCountry = parsed?.country ?? country
  const shownText =
    valueProp === undefined || toE164(shownCountry, text) === valueProp
      ? text
      : (parsed?.national ?? "")
  const value = toE164(shownCountry, shownText)
  const national = value.slice(shownCountry.dial.length + 1)
  const valid =
    !national ||
    (national.length >= shownCountry.min && national.length <= shownCountry.max)
  const showHint = touched && !valid

  function emit(next: PhoneCountry, nextText: string) {
    const e164 = toE164(next, nextText)
    const digits = e164.slice(next.dial.length + 1)
    onValueChange?.(e164, {
      country: next,
      valid: digits.length >= next.min && digits.length <= next.max,
    })
  }

  const options = countries.map((c) => ({
    value: c.code,
    label: c.name,
    description: `+${c.dial}`,
    keywords: [c.dial, `+${c.dial}`, c.code],
    icon: <span aria-hidden>{flagEmoji(c.code)}</span>,
  }))

  return (
    <div
      data-slot="phone-input"
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <div className="flex gap-2">
        <SelectBox
          options={options}
          value={shownCountry.code}
          onValueChange={(next) => {
            const c = countries.find((x) => x.code === next)
            if (!c) return
            setCode(c.code)
            emit(c, shownText)
          }}
          searchable
          disabled={disabled}
          size={size}
          aria-label={labels.country}
          labels={{
            ...SELECT_BOX_LABELS,
            search: labels.search,
            empty: labels.empty,
          }}
          renderValue={(option) => (
            <span className="flex items-center gap-1.5 tabular-nums">
              {option.icon as React.ReactNode}
              {option.description}
            </span>
          )}
          className="w-28 shrink-0"
          contentClassName="w-72"
        />
        <input
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          value={shownText}
          placeholder={labels.number}
          disabled={disabled}
          required={required}
          aria-invalid={invalid || showHint || undefined}
          aria-describedby={
            [describedBy, showHint && hintId].filter(Boolean).join(" ") ||
            undefined
          }
          aria-labelledby={labelledBy}
          aria-label={ariaLabel ?? (labelledBy ? undefined : labels.number)}
          onChange={(event) => {
            const raw = event.target.value
            const international = raw.trim().startsWith("+")
              ? parseE164(raw, countries, shownCountry.code)
              : undefined
            if (international) {
              setCode(international.country.code)
              setText(international.national)
              emit(international.country, international.national)
            } else {
              const cleaned = raw.replace(/[^\d\s()./-]/g, "")
              setText(cleaned)
              emit(shownCountry, cleaned)
            }
            setTouched(false)
          }}
          onBlur={() => setTouched(true)}
          className={cn(
            "w-full min-w-0 rounded-lg border border-input bg-transparent tabular-nums transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
            FIELD_SIZES[size],
            // 16px on phones, so iOS does not zoom in on focus.
            size !== "sm" && "max-md:text-base"
          )}
        />
      </div>
      {showHint && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {labels.length
            .replace("{country}", shownCountry.name)
            .replace("{min}", String(shownCountry.min))
            .replace("{max}", String(shownCountry.max))}
        </p>
      )}
      {name && (
        <input type="hidden" name={name} value={value} disabled={disabled} />
      )}
    </div>
  )
}
