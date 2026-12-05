"use client"

import { CheckIcon, LandmarkIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

/** IBAN lengths of the SEPA countries and some others (ISO 13616 registry). */
export const IBAN_LENGTHS: Record<string, number> = {
  AD: 24,
  AE: 23,
  AL: 28,
  AT: 20,
  BA: 20,
  BE: 16,
  BG: 22,
  BH: 22,
  BR: 29,
  CH: 21,
  CY: 28,
  CZ: 24,
  DE: 22,
  DK: 18,
  EE: 20,
  EG: 29,
  ES: 24,
  FI: 18,
  FO: 18,
  FR: 27,
  GB: 22,
  GE: 22,
  GI: 23,
  GL: 18,
  GR: 27,
  HR: 21,
  HU: 28,
  IE: 22,
  IL: 23,
  IS: 26,
  IT: 27,
  JO: 30,
  KW: 30,
  KZ: 20,
  LB: 28,
  LI: 21,
  LT: 20,
  LU: 20,
  LV: 21,
  MC: 27,
  MD: 24,
  ME: 22,
  MK: 19,
  MT: 31,
  MU: 30,
  NL: 18,
  NO: 15,
  PK: 24,
  PL: 28,
  PS: 29,
  PT: 25,
  QA: 29,
  RO: 24,
  RS: 22,
  SA: 24,
  SE: 24,
  SI: 19,
  SK: 24,
  SM: 27,
  TN: 24,
  TR: 26,
  UA: 29,
  VA: 22,
  VG: 24,
  XK: 20,
}

/** Countries in the SEPA area, for direct debits in euro. */
export const SEPA_COUNTRIES = new Set(
  "AD AT BE BG CH CY CZ DE DK EE ES FI FR GB GI GR HR HU IE IS IT LI LT LU LV MC MT NL NO PL PT RO SE SI SK SM VA".split(
    " "
  )
)

/** Upper case, letters and digits only. */
export function normalizeIban(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "")
}

/** Groups of four for display: `DE89 3704 0044 0532 0130 00`. */
export function formatIban(value: string) {
  return normalizeIban(value).replace(/(.{4})(?=.)/g, "$1 ")
}

/** The ISO 7064 mod 97-10 check of an IBAN. */
export function ibanChecksumValid(value: string) {
  const iban = normalizeIban(value)
  if (iban.length < 5) return false
  const rearranged = iban.slice(4) + iban.slice(0, 4)
  let remainder = 0
  for (const char of rearranged) {
    const code = char >= "A" ? String(char.charCodeAt(0) - 55) : char
    for (const digit of code) remainder = (remainder * 10 + Number(digit)) % 97
  }
  return remainder === 1
}

/** Why an IBAN is not valid, or `undefined` when it is. */
export function ibanProblem(
  value: string
): "country" | "length" | "checksum" | undefined {
  const iban = normalizeIban(value)
  const length = IBAN_LENGTHS[iban.slice(0, 2)]
  if (!length) return "country"
  if (iban.length !== length) return "length"
  return ibanChecksumValid(iban) ? undefined : "checksum"
}

/** A country code as its flag emoji (regional indicator letters). */
function flag(country: string) {
  return /^[A-Z]{2}$/.test(country)
    ? String.fromCodePoint(
        ...[...country].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)
      )
    : ""
}

/** The texts of the IBAN input. */
export interface IbanInputLabels {
  iban: string
  holder: string
  bic: string
  country: string
  length: string
  checksum: string
  valid: string
  sepa: string
  mandate: string
}

export const IBAN_INPUT_LABELS: IbanInputLabels = {
  iban: "IBAN",
  holder: "Account holder",
  bic: "BIC (optional)",
  country: "Unknown country code.",
  length: "A {country} IBAN has {n} characters.",
  checksum: "This IBAN is not valid; check for typos.",
  valid: "Valid IBAN",
  sepa: "SEPA",
  mandate:
    "By providing your IBAN you authorise the merchant to collect payments from your account by SEPA direct debit.",
}

/** What the fields hold; `valid` is the IBAN check. */
export interface IbanValue {
  iban: string
  country: string
  holder: string
  bic: string
  valid: boolean
  sepa: boolean
}

/**
 * Bank details for a SEPA direct debit or a payout: the IBAN in groups of four, with the
 * country's flag and a SEPA badge while typing, checked for country, length and the mod-97
 * checksum (the error shows once the field is left); optionally the account holder and the BIC,
 * and the mandate text. Posted under `name.iban` (normalised), `name.holder`, `name.bic` in a
 * form; `onChange` gets the parsed value.
 */
export function IbanInput({
  name = "bank",
  withHolder = true,
  withBic = false,
  mandate = true,
  onChange,
  labels: custom,
  className,
}: {
  /** The prefix of the posted fields (`bank.iban`, `bank.holder`, `bank.bic`). */
  name?: string
  /** Ask for the account holder (default on). */
  withHolder?: boolean
  /** Ask for the BIC, optional for SEPA payments. */
  withBic?: boolean
  /** Show the SEPA direct debit mandate text under the fields. */
  mandate?: boolean
  /** Every change with the parsed value; `valid` once country, length and checksum pass. */
  onChange?: (value: IbanValue) => void
  labels?: Partial<IbanInputLabels>
  className?: string
}) {
  const labels = { ...IBAN_INPUT_LABELS, ...custom }
  const id = React.useId()
  const [iban, setIban] = React.useState("")
  const [holder, setHolder] = React.useState("")
  const [bic, setBic] = React.useState("")
  const [touched, setTouched] = React.useState(false)

  const country = iban.slice(0, 2)
  const problem = ibanProblem(iban)
  const error =
    touched && iban && problem
      ? problem === "country"
        ? labels.country
        : problem === "length"
          ? labels.length
              .replace("{country}", country)
              .replace("{n}", String(IBAN_LENGTHS[country]))
          : labels.checksum
      : undefined

  function emit(next: Partial<Pick<IbanValue, "iban" | "holder" | "bic">>) {
    const value = { iban, holder, bic, ...next }
    const c = value.iban.slice(0, 2)
    onChange?.({
      ...value,
      country: c,
      valid: !ibanProblem(value.iban),
      sepa: SEPA_COUNTRIES.has(c),
    })
  }

  const field =
    "h-9 w-full min-w-0 rounded-lg border border-input bg-transparent px-3 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"

  return (
    <fieldset
      data-slot="iban-input"
      className={cn("flex flex-col gap-3", className)}
    >
      {withHolder && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-holder`} className="text-sm font-medium">
            {labels.holder}
          </label>
          <input
            id={`${id}-holder`}
            name={`${name}.holder`}
            autoComplete="name"
            value={holder}
            className={field}
            onChange={(event) => {
              setHolder(event.target.value)
              emit({ holder: event.target.value })
            }}
          />
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-iban`} className="text-sm font-medium">
          {labels.iban}
        </label>
        <div className="relative">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-base"
          >
            {flag(country) || (
              <LandmarkIcon className="size-4 text-muted-foreground" />
            )}
          </span>
          <input
            id={`${id}-iban`}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            autoComplete="off"
            spellCheck={false}
            placeholder="DE89 3704 0044 0532 0130 00"
            value={formatIban(iban)}
            className={cn(
              field,
              "pr-24 pl-10 font-mono tracking-wide uppercase",
              error && "border-destructive"
            )}
            onChange={(event) => {
              const next = normalizeIban(event.target.value).slice(0, 34)
              setIban(next)
              emit({ iban: next })
            }}
            onBlur={() => setTouched(true)}
          />
          <input type="hidden" name={`${name}.iban`} value={iban} />
          <span className="absolute inset-y-0 right-2 flex items-center gap-1.5">
            {SEPA_COUNTRIES.has(country) && (
              <span className="rounded-sm bg-info/10 px-1.5 py-0.5 text-[10px] font-semibold text-info">
                {labels.sepa}
              </span>
            )}
            {iban && !problem && (
              <CheckIcon
                aria-label={labels.valid}
                className="size-4 text-success"
              />
            )}
          </span>
        </div>
        {error && (
          <p id={`${id}-error`} className="text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
      {withBic && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-bic`} className="text-sm font-medium">
            {labels.bic}
          </label>
          <input
            id={`${id}-bic`}
            name={`${name}.bic`}
            autoComplete="off"
            spellCheck={false}
            maxLength={11}
            value={bic}
            className={cn(field, "font-mono uppercase")}
            onChange={(event) => {
              const next = event.target.value
                .toUpperCase()
                .replace(/[^A-Z0-9]/g, "")
              setBic(next)
              emit({ bic: next })
            }}
          />
        </div>
      )}
      {mandate && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          {labels.mandate}
        </p>
      )}
    </fieldset>
  )
}
