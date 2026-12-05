"use client"

import * as React from "react"

import { ActionForm, useFieldError } from "@/components/opngw/action-form"
import { FormField } from "@/components/opngw/form-field"
import { PasswordInput } from "@/components/opngw/password-input"
import { validated } from "@/examples/action-form/validate"

function PasswordField() {
  const error = useFieldError("password")
  return (
    <FormField label="New password" required error={error}>
      {(field) => (
        <PasswordInput
          {...field}
          name="password"
          autoComplete="new-password"
          showStrength
        />
      )}
    </FormField>
  )
}

/**
 * In an action form: the strength meter guides, the action decides — a password with fewer than
 * all four rules met comes back as a field error and the focus returns to the field.
 */
export default function PasswordInputForm() {
  return (
    <ActionForm
      action={validated({
        password: ([p = ""]) =>
          p.length < 12 || !/\d/.test(p) || !/[^A-Za-z0-9]/.test(p)
            ? "Meet every requirement below."
            : undefined,
      })}
      submit="Change password"
      className="w-full max-w-sm"
    >
      <PasswordField />
    </ActionForm>
  )
}
