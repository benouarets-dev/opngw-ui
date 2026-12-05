"use client"

import * as React from "react"

import {
  CARD_COLUMNS,
  CHOICE_CARD_CLASS,
  type CardChoice,
  ChoiceCardBody,
} from "@/components/opngw/radio-cards"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

/**
 * Several choices shown as cards with icon, title, description and badge, in a grid or a list.
 * `max` disables the rest once enough are checked; inside a form every value is posted under
 * `name`.
 */
export function CheckboxCards({
  choices,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  name,
  disabled,
  max,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  "aria-label": ariaLabel,
  layout = "grid",
  columns = 3,
  indicator = true,
  className,
}: {
  choices: CardChoice[]
  /** The checked values. Leave undefined for uncontrolled cards. */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  name?: string
  disabled?: boolean
  /** The most cards that can be checked. */
  max?: number
  "aria-invalid"?: boolean
  "aria-describedby"?: string
  "aria-labelledby"?: string
  "aria-label"?: string
  layout?: "grid" | "list"
  columns?: keyof typeof CARD_COLUMNS
  /** The checkbox; without it only the border marks a checked card. */
  indicator?: boolean
  className?: string
}) {
  const [inner, setInner] = React.useState(defaultValue)
  const values = valueProp ?? inner
  const baseId = React.useId()
  const full = max !== undefined && values.length >= max

  function toggle(value: string, checked: boolean) {
    const next = checked
      ? [...values, value]
      : values.filter((v) => v !== value)
    if (valueProp === undefined) setInner(next)
    onValueChange?.(next)
  }

  return (
    <div
      role="group"
      data-slot="checkbox-cards"
      data-invalid={invalid || undefined}
      aria-describedby={describedBy}
      aria-labelledby={labelledBy}
      aria-label={ariaLabel}
      className={cn(
        "grid w-full gap-3",
        layout === "grid" ? CARD_COLUMNS[columns] : "grid-cols-1 gap-2",
        className
      )}
    >
      {choices.map((choice) => {
        const descriptionId = `${baseId}-${choice.value}`
        const checked = values.includes(choice.value)
        return (
          <label
            key={choice.value}
            className={cn(
              CHOICE_CARD_CLASS,
              layout === "list" && "items-center",
              invalid && "border-destructive"
            )}
          >
            <Checkbox
              checked={checked}
              onCheckedChange={(next) => toggle(choice.value, next)}
              disabled={disabled || choice.disabled || (full && !checked)}
              aria-describedby={choice.description ? descriptionId : undefined}
              className={cn(
                layout === "grid" && "order-last",
                !indicator && "sr-only"
              )}
            />
            <ChoiceCardBody
              choice={choice}
              descriptionId={descriptionId}
              list={layout === "list"}
            />
          </label>
        )
      })}
      {name &&
        values.map((value) => (
          <input
            key={value}
            type="hidden"
            name={name}
            value={value}
            disabled={disabled}
          />
        ))}
    </div>
  )
}
