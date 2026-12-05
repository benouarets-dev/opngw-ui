"use client"

import * as React from "react"

import { ActionForm, useFieldError } from "@/components/opngw/action-form"
import { FormField } from "@/components/opngw/form-field"
import { OtpInput } from "@/components/opngw/otp-input"
import { validated } from "@/examples/action-form/validate"

function CodeField() {
  const error = useFieldError("code")
  return (
    <FormField
      label="Verification code"
      required
      description="Sent to the authenticator app. Try 123456."
      error={error}
    >
      {(field) => <OtpInput {...field} name="code" groupSize={3} />}
    </FormField>
  )
}

/** In an action form: the code is posted under `name`; a wrong code comes back as a field error. */
export default function OtpInputForm() {
  return (
    <ActionForm
      action={validated({
        code: ([code]) =>
          code === "123456" ? undefined : "That code is not valid.",
      })}
      submit="Verify"
      className="w-full max-w-sm"
    >
      <CodeField />
    </ActionForm>
  )
}
