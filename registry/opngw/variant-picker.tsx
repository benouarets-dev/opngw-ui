"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** One value of a product option, e.g. "M" of "Size" or "Navy" of "Colour". */
export interface ProductOptionValue {
  value: string
  /** Defaults to `value`. */
  label?: string
  /** A CSS colour for swatches. */
  swatch?: string
  /** An image for image swatches. */
  image?: string
}

/** An option of a product (Size, Colour, Material) and how it is picked. */
export interface ProductOption {
  name: string
  values: ProductOptionValue[]
  /** `swatch` (colour dots), `image` (thumbnails), `buttons` (pills) or `dropdown` (a select). */
  display?: "swatch" | "image" | "buttons" | "dropdown"
  /** A link next to the option's name, e.g. the size guide trigger. */
  aside?: React.ReactNode
}

/** A purchasable combination of option values. */
export interface ProductVariantStock {
  id: string
  /** The option name → value of this variant. */
  options: Record<string, string>
  /** Units in stock; `undefined` for untracked stock. */
  stock?: number
  /** `false` hides the variant from sale (discontinued). */
  available?: boolean
}

/** The texts of the variant picker; `{count}` and `{option}` are filled in. */
export interface VariantPickerLabels {
  soldOut: string
  lowStock: string
  inStock: string
  unavailable: string
  choose: string
}

export const VARIANT_PICKER_LABELS: VariantPickerLabels = {
  soldOut: "Sold out",
  lowStock: "Only {count} left",
  inStock: "In stock",
  unavailable: "Unavailable",
  choose: "Choose {option}",
}

/** The variant matching every selected option value, if any. */
export function findVariant(
  variants: ProductVariantStock[],
  selected: Record<string, string>
) {
  return variants.find((v) =>
    Object.entries(v.options).every(([k, val]) => selected[k] === val)
  )
}

/** Whether a value can still be bought given the other selected values. */
function valueState(
  variants: ProductVariantStock[],
  selected: Record<string, string>,
  option: string,
  value: string
): "available" | "soldOut" | "unavailable" {
  const matches = variants.filter(
    (v) =>
      v.options[option] === value &&
      Object.entries(selected).every(
        ([k, val]) =>
          k === option || v.options[k] === undefined || v.options[k] === val
      )
  )
  if (matches.length === 0 || matches.every((v) => v.available === false))
    return "unavailable"
  if (matches.every((v) => v.stock !== undefined && v.stock <= 0))
    return "soldOut"
  return "available"
}

/**
 * The option pickers of a product page: colour swatches, image swatches, size buttons or a
 * dropdown per option, each value marked sold out (struck through) or unavailable for the
 * current combination, plus the stock state of the chosen variant ("Only 3 left"). Controlled by
 * `selected` (option name → value) and `onSelectedChange`; each option is a radio group.
 */
export function VariantPicker({
  options,
  variants,
  selected,
  onSelectedChange,
  lowStockThreshold = 5,
  showStock = true,
  size = "default",
  labels: custom,
  className,
}: {
  options: ProductOption[]
  variants: ProductVariantStock[]
  selected: Record<string, string>
  onSelectedChange: (selected: Record<string, string>) => void
  /** Stock at or below this shows "Only N left". */
  lowStockThreshold?: number
  showStock?: boolean
  size?: "sm" | "default"
  labels?: Partial<VariantPickerLabels>
  className?: string
}) {
  const labels = { ...VARIANT_PICKER_LABELS, ...custom }
  const variant = findVariant(variants, selected)
  const pick = (option: string, value: string) =>
    onSelectedChange({ ...selected, [option]: value })
  return (
    <div
      data-slot="variant-picker"
      className={cn("flex flex-col gap-5", className)}
    >
      {options.map((option) => (
        <OptionGroup
          key={option.name}
          option={option}
          value={selected[option.name]}
          stateOf={(value) =>
            valueState(variants, selected, option.name, value)
          }
          onPick={(value) => pick(option.name, value)}
          size={size}
          labels={labels}
        />
      ))}
      {showStock && variant && (
        <StockState
          variant={variant}
          threshold={lowStockThreshold}
          labels={labels}
        />
      )}
    </div>
  )
}

/** The stock line of a variant: in stock, only N left, sold out or unavailable. */
export function StockState({
  variant,
  threshold = 5,
  labels: custom,
}: {
  variant: Pick<ProductVariantStock, "stock" | "available">
  threshold?: number
  labels?: Partial<VariantPickerLabels>
}) {
  const labels = { ...VARIANT_PICKER_LABELS, ...custom }
  const [tone, text] =
    variant.available === false
      ? ["bg-muted-foreground", labels.unavailable]
      : variant.stock !== undefined && variant.stock <= 0
        ? ["bg-destructive", labels.soldOut]
        : variant.stock !== undefined && variant.stock <= threshold
          ? [
              "bg-warning",
              labels.lowStock.replace("{count}", String(variant.stock)),
            ]
          : ["bg-success", labels.inStock]
  return (
    <p
      aria-live="polite"
      className="flex items-center gap-2 text-sm text-muted-foreground"
    >
      <span aria-hidden className={cn("size-2 rounded-full", tone)} />
      {text}
    </p>
  )
}

function OptionGroup({
  option,
  value,
  stateOf,
  onPick,
  size,
  labels,
}: {
  option: ProductOption
  value?: string
  stateOf: (value: string) => "available" | "soldOut" | "unavailable"
  onPick: (value: string) => void
  size: "sm" | "default"
  labels: VariantPickerLabels
}) {
  const id = React.useId()
  const display =
    option.display ??
    (option.values.some((v) => v.swatch) ? "swatch" : "buttons")
  const current = option.values.find((v) => v.value === value)
  const head = (
    <div className="flex items-baseline justify-between gap-3 text-sm">
      <span id={id} className="font-medium">
        {option.name}
        {current && display !== "dropdown" && (
          <span className="ml-2 font-normal text-muted-foreground">
            {current.label ?? current.value}
          </span>
        )}
      </span>
      {option.aside}
    </div>
  )
  if (display === "dropdown") {
    return (
      <div className="flex flex-col gap-2">
        {head}
        <select
          aria-labelledby={id}
          value={value ?? ""}
          onChange={(e) => onPick(e.target.value)}
          className="h-9 rounded-lg border bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {!value && (
            <option value="" disabled>
              {labels.choose.replace("{option}", option.name.toLowerCase())}
            </option>
          )}
          {option.values.map((v) => {
            const state = stateOf(v.value)
            return (
              <option
                key={v.value}
                value={v.value}
                disabled={state === "unavailable"}
              >
                {(v.label ?? v.value) +
                  (state === "soldOut" ? ` — ${labels.soldOut}` : "")}
              </option>
            )
          })}
        </select>
      </div>
    )
  }
  const move = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"]
    if (!keys.includes(e.key)) return
    e.preventDefault()
    const buttons = [
      ...e.currentTarget.querySelectorAll<HTMLButtonElement>(
        "[role=radio]:not(:disabled)"
      ),
    ]
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const next =
      buttons[
        (i + (keys.indexOf(e.key) < 2 ? 1 : -1) + buttons.length) %
          buttons.length
      ]
    next?.focus()
    next?.click()
  }
  return (
    <div className="flex flex-col gap-2">
      {head}
      <div
        role="radiogroup"
        aria-labelledby={id}
        onKeyDown={move}
        className="flex flex-wrap gap-2"
      >
        {option.values.map((v) => {
          const state = stateOf(v.value)
          const checked = v.value === value
          const text = v.label ?? v.value
          const label =
            state === "available"
              ? text
              : `${text}, ${state === "soldOut" ? labels.soldOut : labels.unavailable}`
          const common = {
            type: "button" as const,
            role: "radio",
            "aria-checked": checked,
            "aria-label": label,
            title: label,
            tabIndex: checked || (!value && v === option.values[0]) ? 0 : -1,
            disabled: state === "unavailable",
            onClick: () => onPick(v.value),
          }
          if (display === "swatch") {
            return (
              <button
                key={v.value}
                {...common}
                className={cn(
                  "relative inline-flex items-center justify-center rounded-full ring-offset-2 ring-offset-background transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-30",
                  size === "sm" ? "size-6" : "size-8",
                  checked ? "ring-2 ring-foreground" : "ring-1 ring-border"
                )}
              >
                <span
                  aria-hidden
                  className="size-full rounded-full border border-black/10"
                  style={{ background: v.swatch }}
                />
                {state !== "available" && <Strike />}
                {checked && (
                  <CheckIcon
                    aria-hidden
                    className="absolute size-3.5 text-white mix-blend-difference"
                  />
                )}
              </button>
            )
          }
          if (display === "image") {
            return (
              <button
                key={v.value}
                {...common}
                className={cn(
                  "relative overflow-hidden rounded-lg border-2 transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-30",
                  size === "sm" ? "size-10" : "size-14",
                  checked ? "border-foreground" : "border-transparent"
                )}
              >
                {v.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={v.image}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="block size-full"
                    style={{ background: v.swatch }}
                  />
                )}
                {state !== "available" && <Strike />}
              </button>
            )
          }
          return (
            <button
              key={v.value}
              {...common}
              className={cn(
                "relative min-w-11 overflow-hidden rounded-lg border px-3 text-sm transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-40",
                size === "sm" ? "h-8" : "h-10",
                checked
                  ? "border-foreground bg-foreground text-background"
                  : "bg-background hover:border-foreground/50",
                state === "soldOut" && !checked && "text-muted-foreground"
              )}
            >
              {text}
              {state !== "available" && <Strike />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Strike() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full text-muted-foreground"
      preserveAspectRatio="none"
      viewBox="0 0 100 100"
    >
      <line
        x1="0"
        y1="100"
        x2="100"
        y2="0"
        stroke="currentColor"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
