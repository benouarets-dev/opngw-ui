"use client"

import { ShortcutsDialog } from "@/components/opngw/shortcuts-dialog"
import { Kbd } from "@/components/ui/kbd"

/** Nothing visible until you press ?. */
export default function ShortcutsDialogDemo() {
  return (
    <div className="text-sm text-muted-foreground">
      Press <Kbd>?</Kbd> to open the list of shortcuts.
      <ShortcutsDialog />
    </div>
  )
}
