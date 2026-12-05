"use client"

import * as React from "react"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { cn } from "@/lib/utils"

export interface FormFieldLabels {
  /** Read after the label of a required field (the mark itself is “*”). */
  required: string
  /** Shown after the label of a field marked `optional`. */
  optional: string
  /** The visible counter; `{count}` and `{max}`. */
  counter: string
  /** The counter for screen readers. */
  counterLabel: string
}

export const FORM_FIELD_LABELS: FormFieldLabels = {
  required: "required",
  optional: "Optional",
  counter: "{count}/{max}",
  counterLabel: "{count} of {max} characters",
}

/** The props a form field hands its control; spread them onto any input or forms item. */
export interface FormFieldControl {
  id: string
  "aria-describedby"?: string
  "aria-labelledby": string
  "aria-invalid"?: boolean
  required?: boolean
  disabled?: boolean
}

/**
 * A label, a description, an error, a required or optional mark and a character counter around
 * any control. With a function as child, the control gets its id, description, label and
 * invalid state wired (`{...field}`); otherwise give the control `id`.
 */
export function FormField({
  label,
  description,
  error,
  required,
  optional,
  count,
  maxLength,
  id: idProp,
  orientation = "vertical",
  labelAction,
  disabled,
  labels: custom,
  className,
  children,
}: {
  /** The visible label, tied to the control. */
  label: React.ReactNode
  /** A hint under the control. */
  description?: React.ReactNode
  /** Marks the control invalid and is announced. */
  error?: React.ReactNode
  /** Adds a “*” mark (read as “required”) and `required` on the control. */
  required?: boolean
  /** Shows “Optional” after the label instead of a required mark. */
  optional?: boolean
  /** The current length, for the character counter. */
  count?: number
  /** With `count`, shows “count/max”, red when over. */
  maxLength?: number
  /** The control's id; generated when left out. */
  id?: string
  /** `horizontal` puts the label in a column on the left (stacked below `sm`). */
  orientation?: "vertical" | "horizontal"
  /** Next to the label, e.g. a “Forgot password?” link. */
  labelAction?: React.ReactNode
  /** Dims the field and passes `disabled` to the control (render prop). */
  disabled?: boolean
  /** Texts; see `FORM_FIELD_LABELS`. */
  labels?: Partial<FormFieldLabels>
  /** Classes of the outer element. */
  className?: string
  /** The control, or a function that gets its wiring (`{...field}`). */
  children: React.ReactNode | ((field: FormFieldControl) => React.ReactNode)
}) {
  const labels = { ...FORM_FIELD_LABELS, ...custom }
  const generated = React.useId()
  const id = idProp ?? generated
  const labelId = `${id}-label`
  const descriptionId = `${id}-description`
  const errorId = `${id}-error`
  const counterId = `${id}-counter`
  const showCounter = count !== undefined && maxLength !== undefined
  const over = showCounter && count > maxLength
  const invalid = !!error || over

  const field: FormFieldControl = {
    id,
    "aria-labelledby": labelId,
    "aria-describedby":
      [description && descriptionId, error && errorId, showCounter && counterId]
        .filter(Boolean)
        .join(" ") || undefined,
    "aria-invalid": invalid || undefined,
    required: required || undefined,
    disabled: disabled || undefined,
  }

  return (
    <Field
      data-slot="form-field"
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      orientation={orientation}
      className={cn(
        "gap-2",
        orientation === "horizontal" && "max-sm:flex-col max-sm:items-stretch",
        className
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2",
          orientation === "horizontal" &&
            "shrink-0 self-start sm:w-48 sm:pt-1.5"
        )}
      >
        <FieldLabel id={labelId} htmlFor={id} className="gap-1">
          {label}
          {required && (
            <span className="text-destructive" aria-hidden>
              *
            </span>
          )}
          {required && <span className="sr-only">({labels.required})</span>}
          {optional && !required && (
            <span className="text-xs font-normal text-muted-foreground">
              {labels.optional}
            </span>
          )}
        </FieldLabel>
        {labelAction && <span className="ml-auto text-sm">{labelAction}</span>}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {typeof children === "function" ? children(field) : children}
        {(description || showCounter) && (
          <div className="flex items-start gap-3">
            {description && (
              <FieldDescription id={descriptionId} className="flex-1 text-xs">
                {description}
              </FieldDescription>
            )}
            {showCounter && (
              <span
                id={counterId}
                className={cn(
                  "ml-auto shrink-0 text-xs text-muted-foreground tabular-nums",
                  over && "text-destructive"
                )}
              >
                <span aria-hidden>
                  {labels.counter
                    .replace("{count}", String(count))
                    .replace("{max}", String(maxLength))}
                </span>
                <span className="sr-only">
                  {labels.counterLabel
                    .replace("{count}", String(count))
                    .replace("{max}", String(maxLength))}
                </span>
              </span>
            )}
          </div>
        )}
        {error && (
          <FieldError id={errorId} className="text-xs">
            {error}
          </FieldError>
        )}
      </div>
    </Field>
  )
}
