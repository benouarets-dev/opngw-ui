"use client"

import { CheckIcon, CreditCardIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

export type CardBrand =
  | "visa"
  | "mastercard"
  | "amex"
  | "discover"
  | "diners"
  | "jcb"
  | "unionpay"
  | "maestro"

interface BrandRule {
  brand: CardBrand
  label: string
  /** Prefix ranges as [from, to] on the leading digits. */
  ranges: [number, number][]
  lengths: number[]
  /** Digit groups for display, e.g. 4-6-5 for American Express. */
  groups: number[]
  cvc: number
}

/** The brands in detection order (more specific prefixes first). */
export const CARD_BRANDS: BrandRule[] = [
  {
    brand: "amex",
    label: "American Express",
    ranges: [
      [34, 34],
      [37, 37],
    ],
    lengths: [15],
    groups: [4, 6, 5],
    cvc: 4,
  },
  {
    brand: "diners",
    label: "Diners Club",
    ranges: [
      [300, 305],
      [36, 36],
      [38, 39],
    ],
    lengths: [14, 16, 19],
    groups: [4, 6, 4],
    cvc: 3,
  },
  {
    brand: "jcb",
    label: "JCB",
    ranges: [[3528, 3589]],
    lengths: [16, 17, 18, 19],
    groups: [4, 4, 4, 4, 3],
    cvc: 3,
  },
  {
    brand: "discover",
    label: "Discover",
    ranges: [
      [6011, 6011],
      [644, 649],
      [65, 65],
    ],
    lengths: [16, 19],
    groups: [4, 4, 4, 4, 3],
    cvc: 3,
  },
  {
    brand: "unionpay",
    label: "UnionPay",
    ranges: [[62, 62]],
    lengths: [16, 17, 18, 19],
    groups: [4, 4, 4, 4, 3],
    cvc: 3,
  },
  {
    brand: "mastercard",
    label: "Mastercard",
    ranges: [
      [51, 55],
      [2221, 2720],
    ],
    lengths: [16],
    groups: [4, 4, 4, 4],
    cvc: 3,
  },
  {
    brand: "maestro",
    label: "Maestro",
    ranges: [
      [50, 50],
      [56, 58],
      [63, 63],
      [67, 67],
    ],
    lengths: [12, 13, 14, 15, 16, 17, 18, 19],
    groups: [4, 4, 4, 4, 3],
    cvc: 3,
  },
  {
    brand: "visa",
    label: "Visa",
    ranges: [[4, 4]],
    lengths: [13, 16, 19],
    groups: [4, 4, 4, 4, 3],
    cvc: 3,
  },
]

/** The brand of a (partial) card number, from its leading digits. */
export function detectCardBrand(number: string): BrandRule | undefined {
  const digits = number.replace(/\D/g, "")
  return CARD_BRANDS.find((rule) =>
    rule.ranges.some(([from, to]) => {
      const size = String(from).length
      if (digits.length < size) {
        // Not enough digits yet: a match when the typed prefix fits the range.
        const head = Number(digits)
        const lo = Math.floor(from / 10 ** (size - digits.length))
        const hi = Math.floor(to / 10 ** (size - digits.length))
        return digits.length > 0 && head >= lo && head <= hi
      }
      const head = Number(digits.slice(0, size))
      return head >= from && head <= to
    })
  )
}

/** The Luhn checksum every card number carries in its last digit. */
export function luhnValid(number: string) {
  const digits = number.replace(/\D/g, "")
  let sum = 0
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i])
    if (i % 2 === 1) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return digits.length > 0 && sum % 10 === 0
}

/** Groups the digits for display: `4242 4242 4242 4242`, Amex `3782 822463 10005`. */
export function formatCardNumber(number: string) {
  const digits = number.replace(/\D/g, "").slice(0, 19)
  const groups = detectCardBrand(digits)?.groups ?? [4, 4, 4, 4, 3]
  const parts: string[] = []
  let at = 0
  for (const size of groups) {
    if (at >= digits.length) break
    parts.push(digits.slice(at, at + size))
    at += size
  }
  return parts.join(" ")
}

/** A brand mark as a small badge in the brand's colours (no third-party image files). */
export function CardBrandMark({
  brand,
  className,
}: {
  brand?: CardBrand
  className?: string
}) {
  const box = cn(
    "inline-flex h-6 w-9 shrink-0 items-center justify-center rounded-[4px] text-[9px] font-black tracking-tight select-none",
    className
  )
  switch (brand) {
    case "visa":
      return (
        <span aria-hidden className={cn(box, "bg-[#1a1f71] text-white italic")}>
          VISA
        </span>
      )
    case "mastercard":
      return (
        <span aria-hidden className={cn(box, "bg-[#252525]")}>
          <svg viewBox="0 0 24 16" className="h-4 w-6">
            <circle cx="9" cy="8" r="6" fill="#eb001b" />
            <circle cx="15" cy="8" r="6" fill="#f79e1b" />
            <path d="M12 3.2a6 6 0 0 1 0 9.6a6 6 0 0 1 0-9.6z" fill="#ff5f00" />
          </svg>
        </span>
      )
    case "maestro":
      return (
        <span aria-hidden className={cn(box, "bg-[#252525]")}>
          <svg viewBox="0 0 24 16" className="h-4 w-6">
            <circle cx="9" cy="8" r="6" fill="#0099df" />
            <circle cx="15" cy="8" r="6" fill="#ed0006" />
            <path d="M12 3.2a6 6 0 0 1 0 9.6a6 6 0 0 1 0-9.6z" fill="#6c6bbd" />
          </svg>
        </span>
      )
    case "amex":
      return (
        <span aria-hidden className={cn(box, "bg-[#2e77bb] text-white")}>
          AMEX
        </span>
      )
    case "discover":
      return (
        <span
          aria-hidden
          className={cn(box, "bg-white text-[#231f20] ring-1 ring-border")}
        >
          DISC<span className="text-[#f48120]">●</span>
        </span>
      )
    case "diners":
      return (
        <span aria-hidden className={cn(box, "bg-[#0079be] text-white")}>
          DC
        </span>
      )
    case "jcb":
      return (
        <span
          aria-hidden
          className={cn(
            box,
            "bg-gradient-to-r from-[#0e4c96] via-[#e21836] to-[#007940] text-white"
          )}
        >
          JCB
        </span>
      )
    case "unionpay":
      return (
        <span
          aria-hidden
          className={cn(
            box,
            "bg-gradient-to-r from-[#e21836] via-[#00447c] to-[#007b84] text-white"
          )}
        >
          UP
        </span>
      )
    default:
      return (
        <span aria-hidden className={cn(box, "bg-muted text-muted-foreground")}>
          <CreditCardIcon className="size-4" />
        </span>
      )
  }
}

/** The texts of the card input. */
export interface CardInputLabels {
  number: string
  expiry: string
  /** The placeholder of the expiry field. */
  expiryPlaceholder: string
  cvc: string
  name: string
  invalidNumber: string
  invalidExpiry: string
  expired: string
  invalidCvc: string
  brand: string
  accepted: string
}

export const CARD_INPUT_LABELS: CardInputLabels = {
  number: "Card number",
  expiry: "Expiry (MM/YY)",
  expiryPlaceholder: "MM / YY",
  cvc: "Security code",
  name: "Name on card",
  invalidNumber: "This card number is not valid.",
  invalidExpiry: "Enter the expiry as MM/YY.",
  expired: "This card has expired.",
  invalidCvc: "Enter the {n}-digit security code.",
  brand: "Card brand: {brand}",
  accepted: "Accepted cards",
}

/** What the card fields hold; complete when every part is valid. */
export interface CardValue {
  number: string
  brand?: CardBrand
  expiry: string
  cvc: string
  name: string
  complete: boolean
}

function expiryError(expiry: string, now: Date) {
  const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(expiry)
  if (!match) return "invalid" as const
  const month = Number(match[1])
  if (month < 1 || month > 12) return "invalid" as const
  const year = 2000 + Number(match[2])
  const end = Date.UTC(year, month, 1)
  return end <= now.getTime() ? ("expired" as const) : undefined
}

/**
 * Card details for a checkout: the number grouped as the brand prints it, with the brand
 * (Visa, Mastercard, American Express, Discover, Diners Club, JCB, UnionPay, Maestro) shown
 * while typing and checked by length and Luhn; expiry as MM/YY (not in the past); the security
 * code with the brand's length (4 for Amex); optionally the name. Errors show once a field is
 * left. Uses the browser's `cc-*` autofill. Posted under `name.number`, `name.expiry`, … in a
 * form; `onChange` gets the parsed value. **Card data is sensitive:** in production, send it
 * only to your payment provider (or use its hosted fields) and never store it.
 */
export function CardInput({
  name = "card",
  withName = false,
  accepted,
  now,
  onChange,
  labels: custom,
  className,
}: {
  /** The prefix of the posted fields (`card.number`, `card.expiry`, …). */
  name?: string
  /** Also ask for the name on the card. */
  withName?: boolean
  /** Brands to show as accepted under the field; others are rejected. */
  accepted?: CardBrand[]
  /** The reference time for the expiry check (keeps server and client output the same). */
  now?: Date
  /** Every change with the parsed value; `complete` once every field is valid. */
  onChange?: (value: CardValue) => void
  labels?: Partial<CardInputLabels>
  className?: string
}) {
  const labels = { ...CARD_INPUT_LABELS, ...custom }
  const id = React.useId()
  const [number, setNumber] = React.useState("")
  const [expiry, setExpiry] = React.useState("")
  const [cvc, setCvc] = React.useState("")
  const [holder, setHolder] = React.useState("")
  const [touched, setTouched] = React.useState<Record<string, boolean>>({})
  const [reference] = React.useState(() => now ?? new Date())

  const digits = number.replace(/\D/g, "")
  const rule = detectCardBrand(digits)
  const brandAllowed = !rule || !accepted || accepted.includes(rule.brand)
  const numberOk =
    !!rule &&
    brandAllowed &&
    rule.lengths.includes(digits.length) &&
    luhnValid(digits)
  const expiryState = expiryError(expiry, reference)
  const cvcLength = rule?.cvc ?? 3
  const cvcOk = new RegExp(`^\\d{${cvcLength}}$`).test(cvc)
  const errors = {
    number: touched.number && !numberOk ? labels.invalidNumber : undefined,
    expiry:
      touched.expiry && expiryState
        ? expiryState === "expired"
          ? labels.expired
          : labels.invalidExpiry
        : undefined,
    cvc:
      touched.cvc && !cvcOk
        ? labels.invalidCvc.replace("{n}", String(cvcLength))
        : undefined,
  }

  function emit(next: Partial<Omit<CardValue, "complete" | "brand">>) {
    const value = { number: digits, expiry, cvc, name: holder, ...next }
    const r = detectCardBrand(value.number)
    onChange?.({
      ...value,
      brand: r?.brand,
      complete:
        !!r &&
        (!accepted || accepted.includes(r.brand)) &&
        r.lengths.includes(value.number.length) &&
        luhnValid(value.number) &&
        !expiryError(value.expiry, reference) &&
        new RegExp(`^\\d{${r.cvc}}$`).test(value.cvc) &&
        (!withName || value.name.trim().length > 0),
    })
  }

  const field =
    "h-9 w-full min-w-0 bg-transparent px-3 text-sm tabular-nums outline-none placeholder:text-muted-foreground"
  const errorList = Object.values(errors).filter(Boolean)

  return (
    <fieldset
      data-slot="card-input"
      className={cn("flex flex-col gap-2", className)}
    >
      <div
        className={cn(
          "overflow-hidden rounded-lg border border-input shadow-xs focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
          errorList.length > 0 && "border-destructive"
        )}
      >
        <div className="flex items-center border-b border-input pr-2">
          <input
            id={`${id}-number`}
            name={`${name}.number`}
            aria-label={labels.number}
            aria-invalid={!!errors.number || undefined}
            aria-describedby={errorList.length ? `${id}-errors` : undefined}
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="1234 1234 1234 1234"
            value={formatCardNumber(number)}
            className={field}
            onChange={(event) => {
              const next = event.target.value.replace(/\D/g, "").slice(0, 19)
              setNumber(next)
              emit({ number: next })
            }}
            onBlur={() => setTouched((t) => ({ ...t, number: true }))}
          />
          <span className="flex items-center gap-1.5">
            {numberOk && (
              <CheckIcon aria-hidden className="size-4 text-success" />
            )}
            <CardBrandMark brand={rule?.brand} />
            <span className="sr-only" aria-live="polite">
              {rule ? labels.brand.replace("{brand}", rule.label) : ""}
            </span>
          </span>
        </div>
        <div className="grid grid-cols-2">
          <input
            name={`${name}.expiry`}
            aria-label={labels.expiry}
            aria-invalid={!!errors.expiry || undefined}
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder={labels.expiryPlaceholder}
            value={expiry}
            className={cn(field, "border-r border-input")}
            onChange={(event) => {
              const raw = event.target.value.replace(/\D/g, "").slice(0, 4)
              // A leading 2–9 is a month on its own: "4" becomes "04". The slash appears with
              // the first year digit, so deleting never gets stuck on it.
              const digits = /^[2-9]$/.test(raw) ? `0${raw}` : raw
              const value =
                digits.length > 2
                  ? `${digits.slice(0, 2)} / ${digits.slice(2)}`
                  : digits
              setExpiry(value)
              emit({ expiry: value })
            }}
            onBlur={() => setTouched((t) => ({ ...t, expiry: true }))}
          />
          <input
            name={`${name}.cvc`}
            aria-label={labels.cvc}
            aria-invalid={!!errors.cvc || undefined}
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder={rule?.cvc === 4 ? "1234" : "CVC"}
            value={cvc}
            className={field}
            onChange={(event) => {
              const next = event.target.value.replace(/\D/g, "").slice(0, 4)
              setCvc(next)
              emit({ cvc: next })
            }}
            onBlur={() => setTouched((t) => ({ ...t, cvc: true }))}
          />
        </div>
        {withName && (
          <input
            name={`${name}.name`}
            aria-label={labels.name}
            autoComplete="cc-name"
            placeholder={labels.name}
            value={holder}
            className={cn(field, "border-t border-input")}
            onChange={(event) => {
              setHolder(event.target.value)
              emit({ name: event.target.value })
            }}
          />
        )}
      </div>
      {errorList.length > 0 && (
        <ul
          id={`${id}-errors`}
          className="flex flex-col gap-0.5 text-xs text-destructive"
        >
          {errorList.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
      {accepted && (
        <div className="flex items-center gap-1.5">
          <span className="sr-only">{labels.accepted}</span>
          {accepted.map((brand) => (
            <CardBrandMark
              key={brand}
              brand={brand}
              className={cn(rule && rule.brand !== brand && "opacity-30")}
            />
          ))}
        </div>
      )}
    </fieldset>
  )
}
