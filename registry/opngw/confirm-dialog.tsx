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
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** The texts of the confirmation dialog. */
export interface ConfirmDialogLabels {
  confirm: string
  cancel: string
  /** `{text}` to type. */
  typeToConfirm: string
  /** The checkbox text with `acknowledge`. */
  acknowledge: string
  /** The confirm button while `onConfirm` runs. */
  working: string
  /** The heading of the `consequences` list. */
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
 * A confirmation dialog for actions that matter. `tone="danger"` paints the confirm button
 * red with a warning icon (`"destructive"` is the older name of `"danger"`); `confirmText` asks to type a value (a project name) before the button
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
  className,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  /** The element that opens the dialog; focus returns to it on close. */
  trigger?: React.ReactElement
  /** Controlled open state. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Runs on confirm; may be async (a thrown error stays in the dialog). */
  onConfirm: () => void | Promise<void>
  /** The confirm button's text, e.g. "Delete project". */
  confirmLabel?: string
  /** `danger` paints the confirm button red; `destructive` is its deprecated alias. */
  tone?: "default" | "danger" | "destructive" | "warning"
  /** The value the user has to type. */
  confirmText?: string
  /** What the action does, as a list. */
  consequences?: React.ReactNode[]
  /** Require a "cannot be undone" checkbox. */
  acknowledge?: boolean
  /** Replaces the tone's icon. */
  icon?: LucideIcon
  /** Texts; see `CONFIRM_DIALOG_LABELS`. */
  labels?: Partial<ConfirmDialogLabels>
  /** Classes of the dialog content. */
  className?: string
}) {
  const labels = { ...CONFIRM_DIALOG_LABELS, ...custom }
  const danger = tone === "danger" || tone === "destructive"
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
    (danger ? CircleAlertIcon : tone === "warning" ? TriangleAlertIcon : null)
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
      <AlertDialogContent className={cn("sm:max-w-md", className)}>
        <AlertDialogHeader>
          {Icon && (
            <AlertDialogMedia
              className={cn(
                danger && "bg-destructive/10 text-destructive",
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
            <Checkbox
              checked={checked}
              onCheckedChange={(next) => setChecked(next === true)}
              className="mt-0.5"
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
            variant={danger ? "destructive" : "default"}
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
