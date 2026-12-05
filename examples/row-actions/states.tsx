"use client"

import { RowActions } from "@/components/opngw/row-actions"

import { fail, save } from "../action-form/actions"

/**
 * A read-only member: "Transfer" is disabled, "Retry" answers with an error toast and the button
 * shows a spinner while an action runs.
 */
export default function RowActionsStates() {
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-4 rounded-lg border px-4 py-2 text-sm">
      <span className="truncate font-medium">nightly-backup</span>
      <RowActions
        label="Actions for nightly-backup"
        actions={[
          { kind: "link", label: "View logs", href: "#" },
          { label: "Retry", action: fail },
          { label: "Pause", action: save, success: "Paused" },
          { label: "Transfer", action: save, disabled: true },
        ]}
      />
    </div>
  )
}
