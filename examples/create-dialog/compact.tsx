"use client"

import { CreateDialog } from "@/components/opngw/create-dialog"
import { Input } from "@/components/ui/input"

import { save } from "../action-form/actions"

/** `compact`: a small outline trigger for card headers and table rows. */
export default function CreateDialogCompact() {
  return (
    <CreateDialog
      compact
      trigger="Edit"
      title="Edit replicas"
      action={save}
      submit="Save"
    >
      <Input
        name="replicas"
        type="number"
        defaultValue={2}
        aria-label="Replicas"
      />
    </CreateDialog>
  )
}
