"use client"

import { CreditCardIcon, LandmarkIcon, type LucideIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

/** A way to pay, with its form shown while it is selected. */
export interface PaymentMethod {
  id: string
  label: string
  description?: string
  icon?: LucideIcon
  /** Marks next to the label, e.g. `<CardBrandMark brand="visa" />`. */
  marks?: React.ReactNode
  /** The fields of this method (`CardInput`, `IbanInput`), shown when it is chosen. */
  children?: React.ReactNode
  /** Not available for this order (e.g. invoice above a limit); `description` says why. */
  disabled?: boolean
}

/**
 * The payment step of a checkout: one radio card per method (card, SEPA direct debit, PayPal,
 * invoice …) with its marks; the chosen method opens its own fields underneath. Posted as
 * `name` with the method id; `onValueChange` reports the choice.
 */
export function PaymentMethodPicker({
  methods,
  defaultValue,
  name = "payment_method",
  label = "Payment method",
  onValueChange,
  className,
}: {
  methods: PaymentMethod[]
  defaultValue?: string
  name?: string
  /** The group's accessible name. */
  label?: string
  onValueChange?: (id: string) => void
  className?: string
}) {
  const [value, setValue] = React.useState(
    defaultValue ?? methods.find((method) => !method.disabled)?.id
  )
  const id = React.useId()
  return (
    <div
      role="radiogroup"
      aria-label={label}
      data-slot="payment-method-picker"
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border",
        className
      )}
    >
      {methods.map((method, index) => {
        const checked = method.id === value
        const Icon =
          method.icon ?? (method.id === "sepa" ? LandmarkIcon : CreditCardIcon)
        return (
          <div
            key={method.id}
            className={cn(
              "transition-colors",
              index > 0 && "border-t",
              checked && "bg-muted/40"
            )}
          >
            <label
              className={cn(
                "flex cursor-pointer items-center gap-3 px-4 py-3 has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50 has-[input:focus-visible]:ring-inset",
                !checked && "hover:bg-muted/30",
                method.disabled &&
                  "cursor-not-allowed opacity-60 hover:bg-transparent"
              )}
            >
              <input
                type="radio"
                name={name}
                value={method.id}
                checked={checked}
                disabled={method.disabled}
                aria-describedby={
                  method.description ? `${id}-${method.id}` : undefined
                }
                onChange={() => {
                  setValue(method.id)
                  onValueChange?.(method.id)
                }}
                className="size-4 accent-primary"
              />
              <Icon
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground"
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">
                  {method.label}
                </span>
                {method.description && (
                  <span
                    id={`${id}-${method.id}`}
                    className="text-xs text-muted-foreground"
                  >
                    {method.description}
                  </span>
                )}
              </span>
              {method.marks && (
                <span className="flex shrink-0 items-center gap-1">
                  {method.marks}
                </span>
              )}
            </label>
            {checked && method.children && (
              <div className="px-4 pb-4 sm:pl-11">{method.children}</div>
            )}
          </div>
        )
      })}
    </div>
  )
}
