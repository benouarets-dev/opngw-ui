"use client"

import { CircleAlertIcon, Loader2Icon } from "lucide-react"
import * as React from "react"

import { ShortcutHint } from "@/components/opngw/shortcut-hint"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The texts of the save bar. */
export interface SaveBarLabels {
  /** The message without a count; also the bar's region name. */
  unsaved: string
  /** `{n}` changes. */
  changes: string
  save: string
  saving: string
  discard: string
  /** The default text for `error={true}`. */
  error: string
}

export const SAVE_BAR_LABELS: SaveBarLabels = {
  unsaved: "You have unsaved changes",
  changes: "{n} unsaved changes",
  save: "Save changes",
  saving: "Saving…",
  discard: "Discard",
  error: "Saving failed. Try again.",
}

/**
 * A sticky action bar for forms with buffered edits: it appears while `dirty`, says how many
 * changes there are, and offers Discard and Save (⌘/Ctrl S saves from anywhere on the page).
 * `position`: `floating` (a pill over the bottom of the viewport), `bottom` (a full-width bar
 * stuck to the bottom of the scroll area) or `top`. With `guard` the browser asks before leaving
 * with unsaved changes. Listeners attach in a ref callback, no effects.
 */
export function SaveBar({
  dirty,
  saving = false,
  error,
  count,
  onSave,
  onDiscard,
  position = "floating",
  guard = false,
  message,
  labels: custom,
  className,
}: {
  /** Whether there are unsaved changes; the bar shows only then. */
  dirty: boolean
  /** Saving in progress: spinner, buttons disabled. */
  saving?: boolean
  /** An error text, or `true` for the default one. */
  error?: string | boolean
  /** Number of changed fields. */
  count?: number
  /** Called by the Save button and ⌘/Ctrl S. */
  onSave: () => void
  /** Shows a Discard button. */
  onDiscard?: () => void
  /** `floating` pill, or a full-width bar stuck to the `bottom` or `top`. */
  position?: "floating" | "bottom" | "top"
  /** Ask before leaving the page with unsaved changes. */
  guard?: boolean
  /** Replaces the default message (not the error). */
  message?: React.ReactNode
  /** Texts; see `SAVE_BAR_LABELS`. */
  labels?: Partial<SaveBarLabels>
  className?: string
}) {
  const labels = { ...SAVE_BAR_LABELS, ...custom }
  // Re-attached whenever the state it reads changes (ref callback with cleanup).
  const attach = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return
      const onKey = (event: KeyboardEvent) => {
        if (
          (event.metaKey || event.ctrlKey) &&
          event.key.toLowerCase() === "s"
        ) {
          if (!dirty) return
          event.preventDefault()
          if (!saving) onSave()
        }
      }
      const onUnload = (event: BeforeUnloadEvent) => {
        if (guard && dirty) event.preventDefault()
      }
      document.addEventListener("keydown", onKey)
      window.addEventListener("beforeunload", onUnload)
      return () => {
        document.removeEventListener("keydown", onKey)
        window.removeEventListener("beforeunload", onUnload)
      }
    },
    [dirty, saving, onSave, guard]
  )
  const text = error
    ? typeof error === "string"
      ? error
      : labels.error
    : (message ??
      (count !== undefined
        ? labels.changes.replace("{n}", String(count))
        : labels.unsaved))
  return (
    <div
      ref={attach}
      data-slot="save-bar"
      data-state={dirty ? "open" : "closed"}
      aria-hidden={!dirty}
      inert={!dirty}
      className={cn(
        "z-40 transition-all duration-200",
        position === "floating" &&
          "pointer-events-none fixed inset-x-0 bottom-4 flex justify-center px-4",
        position === "bottom" && "sticky bottom-0",
        position === "top" && "sticky top-0",
        !dirty &&
          (position === "top"
            ? "-translate-y-2 opacity-0"
            : "translate-y-2 opacity-0"),
        !dirty && position !== "floating" && "hidden",
        className
      )}
    >
      <div
        role="region"
        aria-label={labels.unsaved}
        className={cn(
          "pointer-events-auto flex flex-wrap items-center gap-x-3 gap-y-2 bg-popover text-sm text-popover-foreground",
          position === "floating"
            ? "w-full max-w-xl rounded-xl border py-2 pr-2 pl-4 shadow-lg"
            : "border-y px-4 py-2.5",
          error && "border-destructive/50"
        )}
      >
        {error && (
          <CircleAlertIcon
            className="size-4 shrink-0 text-destructive"
            aria-hidden
          />
        )}
        <p
          role="status"
          className={cn("min-w-0 flex-1 truncate", error && "text-destructive")}
        >
          {text}
        </p>
        <ShortcutHint
          keys="mod+s"
          size="sm"
          className="hidden text-muted-foreground sm:inline-flex"
        />
        {onDiscard && (
          <Button
            size="sm"
            variant="ghost"
            disabled={saving}
            onClick={onDiscard}
          >
            {labels.discard}
          </Button>
        )}
        <Button size="sm" disabled={saving} onClick={onSave}>
          {saving && (
            <Loader2Icon className="animate-spin" data-icon="inline-start" />
          )}
          {saving ? labels.saving : labels.save}
        </Button>
      </div>
    </div>
  )
}
