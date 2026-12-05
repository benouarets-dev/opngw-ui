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
  id,
  disabled,
  required,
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
  /** The cards in order. */
  choices: CardChoice[]
  /** The checked values. Leave undefined for uncontrolled cards. */
  value?: string[]
  /** The value of an uncontrolled field. */
  defaultValue?: string[]
  /** Called with the new value on every change. */
  onValueChange?: (value: string[]) => void
  /** Posts the value under this name inside a form. */
  name?: string
  /** The group's id, the target of `<Label htmlFor>` (pair it with `aria-labelledby`). */
  id?: string
  /** Dims the control and blocks changes. */
  disabled?: boolean
  /** Stops a form submit while no card is checked (native validation). */
  required?: boolean
  /** The most cards that can be checked. */
  max?: number
  /** Shows the destructive border and ring, like the shadcn Input. */
  "aria-invalid"?: boolean
  /** Ids of the description and error under the field. */
  "aria-describedby"?: string
  /** Ids of the elements that name the field (set by `FormField`). */
  "aria-labelledby"?: string
  /** The accessible name when no label is tied to the field. */
  "aria-label"?: string
  /** `grid` cards or a `list` of rows. */
  layout?: "grid" | "list"
  /** Grid columns from `sm` up (`CARD_COLUMNS`); cards stack on phones. */
  columns?: keyof typeof CARD_COLUMNS
  /** The checkbox; without it only the border marks a checked card. */
  indicator?: boolean
  /** Classes of the outer element. */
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
      id={id}
      role="group"
      data-slot="checkbox-cards"
      data-invalid={invalid || undefined}
      aria-describedby={describedBy}
      aria-labelledby={labelledBy}
      aria-label={ariaLabel}
      className={cn(
        "relative grid w-full gap-3",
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
      {required && !disabled && values.length === 0 && (
        // Invalid while nothing is checked; its focus goes to the first card.
        <input
          aria-hidden
          tabIndex={-1}
          required
          value=""
          onChange={() => {}}
          onFocus={(event) =>
            event.currentTarget.parentElement
              ?.querySelector<HTMLElement>(
                "[role=checkbox]:not([data-disabled])"
              )
              ?.focus()
          }
          className="pointer-events-none absolute bottom-0 left-4 size-px opacity-0"
        />
      )}
    </div>
  )
}
