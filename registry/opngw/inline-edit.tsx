"use client"

import { CheckIcon, Loader2Icon, PencilIcon, XIcon } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The texts of the inline edit field. */
export interface InlineEditLabels {
  /** `{field}`. */
  edit: string
  save: string
  cancel: string
  empty: string
  saving: string
  saved: string
}

export const INLINE_EDIT_LABELS: InlineEditLabels = {
  edit: "Edit {field}",
  save: "Save",
  cancel: "Cancel",
  empty: "Empty",
  saving: "Saving…",
  saved: "Saved",
}

/**
 * A value that turns into a field in place: click it (or focus and press Enter) to edit, Enter or
 * the check saves, Esc or the cross cancels; a textarea saves with ⌘/Ctrl Enter. `type` is `text`,
 * `number`, `textarea` or `select` (with `options`). `validate` returns an error text; `onSave`
 * may be async: the field shows a spinner and stays open with the error if it throws. `format`
 * renders the read view (e.g. a number in the `locale`). `variant="ghost"` blends into headings.
 */
export function InlineEdit({
  value,
  onSave,
  label,
  type = "text",
  options = [],
  placeholder,
  validate,
  format,
  disabled = false,
  variant = "default",
  locale = "en",
  labels: custom,
  className,
}: {
  value: string
  onSave: (value: string) => void | Promise<void>
  /** Name of the field, for the accessible names. */
  label: string
  type?: "text" | "number" | "textarea" | "select"
  options?: { value: string; label: string }[]
  placeholder?: string
  validate?: (value: string) => string | null
  format?: (value: string) => React.ReactNode
  disabled?: boolean
  variant?: "default" | "ghost"
  locale?: string
  labels?: Partial<InlineEditLabels>
  className?: string
}) {
  const labels = { ...INLINE_EDIT_LABELS, ...custom }
  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState(value)
  const [error, setError] = React.useState<string | null>(null)
  const [state, setState] = React.useState<"idle" | "saving" | "saved">("idle")
  const errorId = React.useId()
  const start = () => {
    if (disabled) return
    setDraft(value)
    setError(null)
    setEditing(true)
  }
  const cancel = () => {
    setEditing(false)
    setError(null)
  }
  const save = async () => {
    const problem = validate?.(draft) ?? null
    if (problem) return setError(problem)
    if (draft === value) return setEditing(false)
    setState("saving")
    try {
      await onSave(draft)
      setEditing(false)
      setState("saved")
      setTimeout(() => setState("idle"), 1500)
    } catch (e) {
      setState("idle")
      setError(e instanceof Error ? e.message : String(e))
    }
  }
  const display =
    value === ""
      ? null
      : format
        ? format(value)
        : type === "number"
          ? Number(value).toLocaleString(locale)
          : type === "select"
            ? (options.find((o) => o.value === value)?.label ?? value)
            : value
  // Focuses and selects the field when it opens.
  const focus = (el: HTMLInputElement | HTMLTextAreaElement | null) => {
    if (el && el.dataset.focused !== "1") {
      el.dataset.focused = "1"
      el.focus()
      if ("select" in el && type !== "textarea") el.select()
    }
  }
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault()
      cancel()
    } else if (
      event.key === "Enter" &&
      (type !== "textarea" || event.metaKey || event.ctrlKey)
    ) {
      event.preventDefault()
      void save()
    }
  }
  if (!editing)
    return (
      <span
        data-slot="inline-edit"
        className={cn(
          "group inline-flex max-w-full items-center gap-1",
          className
        )}
      >
        <button
          type="button"
          disabled={disabled}
          onClick={start}
          aria-label={`${labels.edit.replace("{field}", label)}: ${
            typeof display === "string" ? display : value || labels.empty
          }`}
          className={cn(
            "-mx-1.5 min-w-0 truncate rounded-md px-1.5 py-0.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
            !disabled && "hover:bg-muted",
            variant === "default" &&
              !disabled &&
              "border border-transparent hover:border-border",
            type === "textarea" && "whitespace-pre-wrap"
          )}
        >
          {display ?? (
            <span className="text-muted-foreground italic">
              {placeholder ?? labels.empty}
            </span>
          )}
        </button>
        {!disabled && state === "idle" && (
          <PencilIcon
            aria-hidden
            className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
          />
        )}
        {state === "saved" && (
          <span role="status" className="text-xs text-success">
            <CheckIcon className="inline size-3.5" aria-hidden />{" "}
            <span className="sr-only">{labels.saved}</span>
          </span>
        )}
      </span>
    )
  const common = {
    "aria-label": label,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    disabled: state === "saving",
    onKeyDown,
  }
  return (
    <span
      data-slot="inline-edit"
      data-editing
      className={cn("inline-flex max-w-full flex-col gap-1", className)}
    >
      <span className="flex items-start gap-1">
        {type === "textarea" ? (
          <Textarea
            {...common}
            ref={focus}
            rows={3}
            value={draft}
            placeholder={placeholder}
            onChange={(e) => setDraft(e.target.value)}
            className="min-w-64"
          />
        ) : type === "select" ? (
          <NativeSelect
            aria-label={label}
            value={draft}
            disabled={state === "saving"}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            className="h-8"
          >
            {options.map((o) => (
              <NativeSelectOption key={o.value} value={o.value}>
                {o.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        ) : (
          <Input
            {...common}
            ref={focus}
            type={type}
            value={draft}
            placeholder={placeholder}
            onChange={(e) => setDraft(e.target.value)}
            className="h-8 min-w-40"
          />
        )}
        <Button
          size="icon-sm"
          aria-label={labels.save}
          onClick={() => void save()}
          disabled={state === "saving"}
        >
          {state === "saving" ? (
            <Loader2Icon className="animate-spin" />
          ) : (
            <CheckIcon />
          )}
        </Button>
        <Button
          size="icon-sm"
          variant="outline"
          aria-label={labels.cancel}
          onClick={cancel}
          disabled={state === "saving"}
        >
          <XIcon />
        </Button>
      </span>
      {error && (
        <span id={errorId} role="alert" className="text-xs text-destructive">
          {error}
        </span>
      )}
      {state === "saving" && <span className="sr-only">{labels.saving}</span>}
    </span>
  )
}
