"use client"

import * as React from "react"

import {
  MAIL_SHORTCUTS_DIALOG_LABELS,
  type MailShortcutAction,
  MailShortcutsDialog,
  useMailShortcuts,
} from "@/components/opngw/mail-shortcuts"
import { Button } from "@/components/ui/button"

const ACTIONS = Object.keys(
  MAIL_SHORTCUTS_DIALOG_LABELS.actions
) as MailShortcutAction[]

/** Press j, k, e, #, r, c or g then i: the last action shows below. ? opens the list. */
export default function MailShortcutsDemo() {
  const [open, setOpen] = React.useState(false)
  const [last, setLast] = React.useState<MailShortcutAction>()
  const handlers = Object.fromEntries(
    ACTIONS.map((a) => [
      a,
      a === "help" ? () => setOpen((o) => !o) : () => setLast(a),
    ])
  )
  const ref = useMailShortcuts(handlers)
  return (
    <div ref={ref} className="flex flex-col items-center gap-3">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Show shortcuts
      </Button>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {last
          ? `Last: ${MAIL_SHORTCUTS_DIALOG_LABELS.actions[last]}`
          : "Press a key"}
      </p>
      <MailShortcutsDialog open={open} onOpenChange={setOpen} />
    </div>
  )
}
