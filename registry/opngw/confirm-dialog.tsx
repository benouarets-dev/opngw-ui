"use client"

import {
  CircleAlertIcon,
  Loader2Icon,
  type LucideIcon,
  TriangleAlertIcon,
} from "lucide-react"
import * as React from "react"

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** The texts of the confirmation dialog. */
export interface ConfirmDialogLabels {
  confirm: string
  cancel: string
  /** `{text}` to type. */
  typeToConfirm: string
  acknowledge: string
  working: string
  consequences: string
}

export const CONFIRM_DIALOG_LABELS: ConfirmDialogLabels = {
  confirm: "Confirm",
  cancel: "Cancel",
  typeToConfirm: "Type {text} to confirm",
  acknowledge: "I understand that this cannot be undone",
  working: "Working…",
  consequences: "This will",
}

/**
 * A confirmation dialog for actions that matter. `tone="destructive"` paints the confirm button
 * red with a warning icon; `confirmText` asks to type a value (a project name) before the button
 * enables (type-to-confirm, case-sensitive, paste allowed); `consequences` lists what happens;
 * `acknowledge` adds a checkbox. `onConfirm` may be async: the button spins, the dialog stays open
 * and shows the error if it throws, and closes on success. Pass a `trigger` element or control it
 * with `open`.
 */
export function ConfirmDialog({
  title,
  description,
  trigger,
  open: openProp,
  onOpenChange,
  onConfirm,
  confirmLabel,
  tone = "default",
  confirmText,
  consequences,
  acknowledge = false,
  icon,
  labels: custom,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  /** The element that opens the dialog. */
  trigger?: React.ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onConfirm: () => void | Promise<void>
  confirmLabel?: string
  tone?: "default" | "destructive" | "warning"
  /** The value the user has to type. */
  confirmText?: string
  /** What the action does, as a list. */
  consequences?: React.ReactNode[]
  acknowledge?: boolean
  icon?: LucideIcon
  labels?: Partial<ConfirmDialogLabels>
}) {
  const labels = { ...CONFIRM_DIALOG_LABELS, ...custom }
  const [openState, setOpenState] = React.useState(false)
  const open = openProp ?? openState
  const [typed, setTyped] = React.useState("")
  const [checked, setChecked] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const inputId = React.useId()
  const setOpen = (next: boolean) => {
    if (busy) return
    setOpenState(next)
    onOpenChange?.(next)
    if (!next) {
      setTyped("")
      setChecked(false)
      setError(null)
    }
  }
  const ready =
    (!confirmText || typed === confirmText) && (!acknowledge || checked)
  const Icon =
    icon ??
    (tone === "destructive"
      ? CircleAlertIcon
      : tone === "warning"
        ? TriangleAlertIcon
        : null)
  const run = async () => {
    setBusy(true)
    setError(null)
    try {
      await onConfirm()
      setBusy(false)
      setOpenState(false)
      onOpenChange?.(false)
      setTyped("")
      setChecked(false)
    } catch (e) {
      setBusy(false)
      setError(e instanceof Error ? e.message : String(e))
    }
  }
  const [before, after] = labels.typeToConfirm.split("{text}")
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      {trigger && <AlertDialogTrigger render={trigger} />}
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          {Icon && (
            <AlertDialogMedia
              className={cn(
                tone === "destructive" && "bg-destructive/10 text-destructive",
                tone === "warning" && "bg-warning/15 text-warning"
              )}
            >
              <Icon />
            </AlertDialogMedia>
          )}
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && (
            <AlertDialogDescription>{description}</AlertDialogDescription>
          )}
        </AlertDialogHeader>
        {consequences && consequences.length > 0 && (
          <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/40 p-3 text-sm">
            <p className="font-medium">{labels.consequences}</p>
            <ul className="list-disc pl-5 text-muted-foreground">
              {consequences.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        )}
        {confirmText && (
          <div className="flex flex-col gap-2">
            <label htmlFor={inputId} className="text-sm">
              {before}
              <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs font-semibold">
                {confirmText}
              </code>
              {after}
            </label>
            <Input
              id={inputId}
              value={typed}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && ready && !busy) void run()
              }}
              aria-invalid={typed.length > 0 && typed !== confirmText}
            />
          </div>
        )}
        {acknowledge && (
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="mt-0.5 size-4 accent-[var(--destructive)]"
            />
            {labels.acknowledge}
          </label>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => setOpen(false)}
          >
            {labels.cancel}
          </Button>
          <Button
            variant={tone === "destructive" ? "destructive" : "default"}
            disabled={!ready || busy}
            onClick={() => void run()}
          >
            {busy && (
              <Loader2Icon className="animate-spin" data-icon="inline-start" />
            )}
            {busy ? labels.working : (confirmLabel ?? labels.confirm)}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
