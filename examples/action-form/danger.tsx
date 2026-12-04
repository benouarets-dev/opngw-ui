"use client"

import { ActionForm } from "@/components/opngw/action-form"

import { save } from "./actions"

/** A destructive card with a confirmation before it submits. */
export default function ActionFormDanger() {
  return (
    <ActionForm
      className="w-full max-w-xl"
      action={save}
      danger
      title="Delete application"
      description="Removes the application, its deployments and its logs."
      submit="Delete"
      variant="destructive"
      confirm="shop and everything in it will be deleted. This cannot be undone."
    />
  )
}
