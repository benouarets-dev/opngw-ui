"use client"

import { ActionForm } from "@/components/opngw/action-form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { save } from "./actions"

export default function ActionFormDemo() {
  return (
    <ActionForm
      className="w-full max-w-xl"
      action={save}
      title="Name"
      description="Shown in the console and in URLs."
      hint="Lowercase letters, digits and dashes."
      submit="Save"
    >
      <Label htmlFor="name" className="sr-only">
        Name
      </Label>
      <Input id="name" name="name" defaultValue="shop" />
    </ActionForm>
  )
}
