"use client"

import { ActionForm } from "@/components/opngw/action-form"

import { createToken } from "./actions"

/** The action returns a one-time `secret`, shown until the page is left. */
export default function ActionFormSecret() {
  return (
    <ActionForm
      className="w-full max-w-xl"
      action={createToken}
      submit="Create token"
    />
  )
}
