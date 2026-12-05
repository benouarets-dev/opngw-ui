"use client"

import { ConfirmDialog } from "@/components/opngw/confirm-dialog"
import { Button } from "@/components/ui/button"

/** Type-to-confirm before deleting a project, with the consequences listed. */
export default function ConfirmDialogDemo() {
  return (
    <ConfirmDialog
      tone="destructive"
      title="Delete the project api?"
      description="This cannot be undone."
      confirmText="api"
      confirmLabel="Delete project"
      consequences={[
        "remove 3 deployments and their URLs",
        "delete 12 environment variables",
        "detach the domain api.acme.dev",
      ]}
      onConfirm={() => new Promise((r) => setTimeout(r, 800))}
      trigger={<Button variant="destructive">Delete project</Button>}
    />
  )
}
