"use client"

import { ConfirmDialog } from "@/components/opngw/confirm-dialog"
import { Button } from "@/components/ui/button"

/** A plain confirmation, a warning with a checkbox, and an async action that fails. */
export default function ConfirmDialogVariants() {
  return (
    <div className="flex flex-wrap gap-2">
      <ConfirmDialog
        title="Redeploy production?"
        description="The current build is deployed again with the latest variables."
        confirmLabel="Redeploy"
        onConfirm={() => {}}
        trigger={<Button variant="outline">Redeploy</Button>}
      />
      <ConfirmDialog
        tone="warning"
        title="Rotate the signing key?"
        description="Sessions signed with the old key end within an hour."
        acknowledge
        confirmLabel="Rotate key"
        labels={{ acknowledge: "I have told the team" }}
        onConfirm={() => {}}
        trigger={<Button variant="outline">Rotate key</Button>}
      />
      <ConfirmDialog
        tone="destructive"
        title="Revoke all tokens?"
        confirmLabel="Revoke"
        onConfirm={() =>
          new Promise((_, no) =>
            setTimeout(
              () => no(new Error("Permission denied: owners only.")),
              600
            )
          )
        }
        trigger={<Button variant="outline">Failing action</Button>}
      />
    </div>
  )
}
