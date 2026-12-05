"use client"

import * as React from "react"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

/** One card of radio cards or checkbox cards. */
export interface CardChoice {
  value: string
  title: string
  description?: string
  /** A Lucide icon (or any component taking `className`), or a ready node. */
  icon?:
    | React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
    | React.ReactElement
  /** A short note in the corner, e.g. “Recommended” or a price. */
  badge?: React.ReactNode
  disabled?: boolean
}

/** Grid columns by count; the cards stack on small screens. */
export const CARD_COLUMNS = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
} as const

/** The look of a choice card; checked, focus, invalid and disabled come from its control. */
export const CHOICE_CARD_CLASS =
  "relative flex cursor-pointer gap-3 rounded-lg border bg-card p-3 text-left text-card-foreground transition-colors hover:bg-muted/50 has-data-checked:border-primary has-data-checked:bg-primary/5 has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50 has-data-disabled:hover:bg-card dark:has-data-checked:bg-primary/10"

/** Icon, title, badge and description of a choice card. */
export function ChoiceCardBody({
  choice,
  descriptionId,
  list,
}: {
  /** The card's icon, title, badge and description. */
  choice: CardChoice
  /** The id of the description, for the control's `aria-describedby`. */
  descriptionId: string
  /** List cards put the icon and text in one row. */
  list?: boolean
}) {
  const Icon = choice.icon
  return (
    <span
      className={cn(
        "flex min-w-0 flex-1 gap-3",
        list ? "items-center" : "flex-col"
      )}
    >
      {Icon &&
        (React.isValidElement(Icon) ? (
          Icon
        ) : (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <Icon aria-hidden className="size-4" />
          </span>
        ))}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2 text-sm leading-snug font-medium">
          {choice.title}
          {choice.badge && (
            <span className="ml-auto rounded-md bg-secondary px-1.5 py-0.5 text-[0.7rem] font-medium text-secondary-foreground">
              {choice.badge}
            </span>
          )}
        </span>
        {choice.description && (
          <span
            id={descriptionId}
            className="text-xs leading-snug text-muted-foreground"
          >
            {choice.description}
          </span>
        )}
      </span>
    </span>
  )
}

/**
 * A single choice shown as cards with icon, title, description and badge, in a grid or a list.
 * Arrow keys move between the cards; inside a form the value is posted under `name`.
 */
export function RadioCards({
  choices,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  name,
  id,
  disabled,
  required,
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
  /** The chosen value; `null` for none. Leave undefined for uncontrolled cards. */
  value?: string | null
  /** The value of an uncontrolled field. */
  defaultValue?: string | null
  /** Called with the new value on every change. */
  onValueChange?: (value: string) => void
  /** Posts the value under this name inside a form (native radios, so `required` validates). */
  name?: string
  /** The group's id, the target of `<Label htmlFor>` (pair it with `aria-labelledby`). */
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
  /** `grid` cards or a `list` of rows. */
  layout?: "grid" | "list"
  /** Grid columns from `sm` up (`CARD_COLUMNS`); cards stack on phones. */
  columns?: keyof typeof CARD_COLUMNS
  /** The radio circle; without it only the border marks the choice. */
  indicator?: boolean
  /** Classes of the outer element. */
  className?: string
}) {
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp === undefined ? inner : valueProp
  const baseId = React.useId()
  return (
    <RadioGroup
      data-slot="radio-cards"
      id={id}
      name={name}
      value={value ?? ""}
      onValueChange={(next) => {
        if (valueProp === undefined) setInner(next as string)
        onValueChange?.(next as string)
      }}
      disabled={disabled}
      required={required}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      aria-labelledby={labelledBy}
      aria-label={ariaLabel}
      className={cn(
        "gap-3",
        layout === "grid" ? CARD_COLUMNS[columns] : "grid-cols-1 gap-2",
        className
      )}
    >
      {choices.map((choice) => {
        const descriptionId = `${baseId}-${choice.value}`
        return (
          <label
            key={choice.value}
            className={cn(
              CHOICE_CARD_CLASS,
              layout === "list" && "items-center",
              invalid && "border-destructive"
            )}
          >
            <RadioGroupItem
              value={choice.value}
              disabled={choice.disabled}
              aria-describedby={choice.description ? descriptionId : undefined}
              className={cn(
                layout === "grid" && "order-last",
                layout === "list" && "order-first",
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
    </RadioGroup>
  )
}
