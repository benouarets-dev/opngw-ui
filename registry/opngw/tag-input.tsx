"use client"

import { XIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

export interface TagInputLabels {
  /** Shown while there are no tags. */
  placeholder: string
  /** The × button's accessible name; `{tag}` is the tag. */
  remove: string
}

export const TAG_INPUT_LABELS: TagInputLabels = {
  placeholder: "Add…",
  remove: "Remove {tag}",
}

const SIZES = {
  sm: "min-h-7 text-xs",
  default: "min-h-8 text-base md:text-sm",
  lg: "min-h-9 text-base md:text-sm",
} as const

/**
 * A field for a list of short values (labels, domains, e-mail addresses): Enter, comma or
 * paste adds tags, Backspace in the empty field removes the last one, × removes any. `validate`
 * rejects a value with a message; `suggestions` offer completions. Inside a form every tag is
 * posted under `name`; `onValueChange` gets the list on each change.
 */
export function TagInput({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  onChange,
  name,
  id,
  placeholder,
  label,
  suggestions = [],
  validate,
  max,
  removeLabel,
  disabled = false,
  required,
  "aria-invalid": invalidProp,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  "aria-label": ariaLabel,
  size = "default",
  labels: custom,
  className,
}: {
  /** The tags. Leave undefined for an uncontrolled field. */
  value?: string[]
  /** The initial tags of an uncontrolled field. */
  defaultValue?: string[]
  /** Called with the whole list after each change. */
  onValueChange?: (tags: string[]) => void
  /** @deprecated Use `onValueChange`; called with the same list. */
  onChange?: (tags: string[]) => void
  /** Posts every tag under this name inside a form. */
  name?: string
  /** The text field's id, so `<Label htmlFor>` names it. */
  id?: string
  /** @deprecated Use `labels.placeholder`. */
  placeholder?: string
  /** Accessible name of the field; prefer a `<Label htmlFor>` or `aria-labelledby`. */
  label?: string
  /** Completions offered while typing (a native datalist). */
  suggestions?: string[]
  /** Returns an error message for a value that is not allowed. */
  validate?: (value: string) => string | undefined
  /** The most tags; the field stops taking input at the limit. */
  max?: number
  /** @deprecated Use `labels.remove`. */
  removeLabel?: string
  /** Tags stay visible (and posted) but cannot be changed. */
  disabled?: boolean
  /** Stops a form submit while there is no tag (native validation). */
  required?: boolean
  /** Shows the destructive border and ring, like the shadcn Input. */
  "aria-invalid"?: boolean
  /** Ids of the description and error under the field. */
  "aria-describedby"?: string
  /** Ids of the elements that name the field (set by `FormField`). */
  "aria-labelledby"?: string
  /** The accessible name when no label is tied to the field. */
  "aria-label"?: string
  /** `sm` (h-7), `default` (h-8) as the shadcn Input, or `lg` (h-9); grows with the tags. */
  size?: keyof typeof SIZES
  /** Texts; see `TAG_INPUT_LABELS`. */
  labels?: Partial<TagInputLabels>
  /** Classes of the outer element. */
  className?: string
}) {
  const labels = {
    ...TAG_INPUT_LABELS,
    ...(placeholder !== undefined && { placeholder }),
    ...(removeLabel !== undefined && { remove: removeLabel }),
    ...custom,
  }
  const input = React.useRef<HTMLInputElement>(null)
  const [inner, setInner] = React.useState(defaultValue)
  const tags = valueProp ?? inner
  const [draft, setDraft] = React.useState("")
  const [error, setError] = React.useState<string>()
  const listId = React.useId()
  const errorId = React.useId()
  const full = max !== undefined && tags.length >= max
  const invalid = !!error || !!invalidProp

  function change(next: string[]) {
    if (valueProp === undefined) setInner(next)
    onValueChange?.(next)
    onChange?.(next)
  }

  function commit(values: string[]) {
    let next = [...tags]
    for (const raw of values) {
      const value = raw.trim()
      if (!value || next.includes(value)) continue
      if (max !== undefined && next.length >= max) break
      const problem = validate?.(value)
      if (problem) {
        setError(problem)
        return
      }
      next = [...next, value]
    }
    setError(undefined)
    setDraft("")
    if (next.length !== tags.length) change(next)
  }

  function remove(tag: string) {
    change(tags.filter((t) => t !== tag))
    // The × button disappears with its tag; keep the focus in the field.
    input.current?.focus()
  }

  const open = suggestions.filter(
    (s) => !tags.includes(s) && s.toLowerCase().includes(draft.toLowerCase())
  )

  return (
    <div data-slot="tag-input" className={cn("flex flex-col gap-1", className)}>
      <div
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        // A click on the empty area (not on a tag) puts the caret in the field.
        onPointerDown={(event) => {
          if (event.target === event.currentTarget && !disabled) {
            event.preventDefault()
            input.current?.focus()
          }
        }}
        className={cn(
          "relative flex w-full min-w-0 cursor-text flex-wrap items-center gap-1 rounded-lg border border-input bg-transparent px-1 py-0.5 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
          "data-invalid:border-destructive data-invalid:ring-3 data-invalid:ring-destructive/20 dark:data-invalid:border-destructive/50 dark:data-invalid:ring-destructive/40",
          "data-disabled:cursor-not-allowed data-disabled:bg-input/50 data-disabled:opacity-50 dark:data-disabled:bg-input/80",
          SIZES[size]
        )}
      >
        {tags.map((tag) => (
          <span
            key={tag}
            className={cn(
              "inline-flex h-6 max-w-full min-w-0 items-center gap-0.5 rounded-md bg-secondary pl-2 text-xs font-medium text-secondary-foreground",
              disabled ? "pr-2" : "pr-0.5"
            )}
          >
            <span className="truncate" title={tag}>
              {tag}
            </span>
            {!disabled && (
              <button
                type="button"
                aria-label={labels.remove.replace("{tag}", tag)}
                onClick={() => remove(tag)}
                className="relative flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground outline-none after:absolute after:-inset-1.5 after:content-[''] hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <XIcon aria-hidden className="size-3" />
              </button>
            )}
            {name && <input type="hidden" name={name} value={tag} />}
          </span>
        ))}
        <input
          ref={input}
          id={id}
          value={draft}
          aria-label={ariaLabel ?? (labelledBy ? undefined : label)}
          aria-labelledby={labelledBy}
          aria-invalid={invalid || undefined}
          aria-describedby={
            [describedBy, error && errorId].filter(Boolean).join(" ") ||
            undefined
          }
          list={suggestions.length > 0 ? listId : undefined}
          placeholder={tags.length === 0 ? labels.placeholder : undefined}
          disabled={disabled || full}
          // Native validation while there is no tag; the typed draft does not count.
          required={required && tags.length === 0}
          className="h-6 min-w-24 flex-1 bg-transparent px-1 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
          onChange={(event) => {
            setDraft(event.target.value)
            setError(undefined)
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              // An empty Enter submits the form as in any text field.
              if (event.key === "Enter" && !draft.trim()) return
              event.preventDefault()
              commit([draft])
            } else if (event.key === "Backspace" && !draft && tags.length) {
              remove(tags[tags.length - 1])
            }
          }}
          onBlur={() => draft && commit([draft])}
          onPaste={(event) => {
            const text = event.clipboardData.getData("text")
            if (!/[,\n]/.test(text)) return
            event.preventDefault()
            commit(text.split(/[,\n]/))
          }}
        />
        {open.length > 0 && (
          <datalist id={listId}>
            {open.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
