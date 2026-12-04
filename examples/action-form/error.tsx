"use client"

import { ActionForm } from "@/components/opngw/action-form"
import { Input } from "@/components/ui/input"

import { fail } from "./actions"

/**
 * The action returns `{ error }`: an alert above the button, and the fields keep what was typed.
 * Edit the name and submit to see it. After a success the fields go back to their defaults.
 */
export default function ActionFormError() {
  return (
    <ActionForm className="w-full max-w-sm" action={fail} submit="Rename">
      <Input name="name" defaultValue="shop" aria-label="Name" />
    </ActionForm>
  )
}
