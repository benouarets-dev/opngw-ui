"use client"

import { XIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * A field for a list of short values (labels, domains, e-mail addresses): Enter, comma or
 * paste adds tags, Backspace in the empty field removes the last one, × removes any. `validate`
 * rejects a value with a message; `suggestions` offer completions. Inside a form every tag is
 * posted under `name`; `onChange` gets the list on each change.
 */
export function TagInput({
  defaultValue = [],
  onChange,
  name,
  placeholder = "Add…",
  label,
  suggestions = [],
  validate,
  max,
  removeLabel = "Remove {tag}",
  disabled = false,
  className,
}: {
  /** The initial tags. */
  defaultValue?: string[]
  /** Called with the whole list after each change. */
  onChange?: (tags: string[]) => void
  /** Posts every tag under this name inside a form. */
  name?: string
  /** Shown while there are no tags. */
  placeholder?: string
  /** Accessible name of the field. */
  label: string
  /** Completions offered while typing (a native datalist). */
  suggestions?: string[]
  /** Returns an error message for a value that is not allowed. */
  validate?: (value: string) => string | undefined
  /** The most tags; the field stops taking input at the limit. */
  max?: number
  /** The × button's accessible name; `{tag}` is the tag. */
  removeLabel?: string
  /** Tags stay visible (and posted) but cannot be changed. */
  disabled?: boolean
  className?: string
}) {
  const input = React.useRef<HTMLInputElement>(null)
  const [tags, setTags] = React.useState(defaultValue)
  const [draft, setDraft] = React.useState("")
  const [error, setError] = React.useState<string>()
  const listId = React.useId()
  const errorId = React.useId()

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
    setTags(next)
    onChange?.(next)
  }

  function remove(tag: string) {
    const next = tags.filter((t) => t !== tag)
    setTags(next)
    onChange?.(next)
    // The × button disappears with its tag; keep the focus in the field.
    input.current?.focus()
  }

  const open = suggestions.filter(
    (s) => !tags.includes(s) && s.toLowerCase().includes(draft.toLowerCase())
  )

  return (
    <div data-slot="tag-input" className={cn("flex flex-col gap-1", className)}>
      <div
        className={cn(
          "flex min-h-9 flex-wrap items-center gap-1 rounded-lg border border-input bg-transparent px-1.5 py-1 shadow-xs focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
          error &&
            "border-destructive focus-within:border-destructive focus-within:ring-destructive/20",
          disabled && "cursor-not-allowed opacity-50"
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
                aria-label={removeLabel.replace("{tag}", tag)}
                onClick={() => remove(tag)}
                className="flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground outline-none hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <XIcon aria-hidden className="size-3" />
              </button>
            )}
            {name && <input type="hidden" name={name} value={tag} />}
          </span>
        ))}
        <input
          ref={input}
          value={draft}
          aria-label={label}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? errorId : undefined}
          list={suggestions.length > 0 ? listId : undefined}
          placeholder={tags.length === 0 ? placeholder : undefined}
          disabled={disabled || (max !== undefined && tags.length >= max)}
          className="h-6 min-w-24 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
          onChange={(event) => {
            setDraft(event.target.value)
            setError(undefined)
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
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
