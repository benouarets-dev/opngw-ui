"use client"

import { CreateDialog } from "@/components/opngw/create-dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { save } from "../action-form/actions"

export default function CreateDialogDemo() {
  return (
    <CreateDialog
      trigger="Add domain"
      title="Add a domain"
      description="Point the host at opngw, then add it here."
      action={save}
      submit="Add"
    >
      <Field>
        <FieldLabel htmlFor="host">Host</FieldLabel>
        <Input id="host" name="host" placeholder="shop.example.com" required />
      </Field>
    </CreateDialog>
  )
}
