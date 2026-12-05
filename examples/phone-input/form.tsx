"use client"

import * as React from "react"

import { ActionForm, useFieldError } from "@/components/opngw/action-form"
import { FormField } from "@/components/opngw/form-field"
import { PhoneInput } from "@/components/opngw/phone-input"
import { validated } from "@/examples/action-form/validate"

function PhoneField() {
  const error = useFieldError("phone")
  return (
    <FormField
      label="Phone"
      required
      description="For on-call alerts by SMS."
      error={error}
    >
      {(field) => <PhoneInput {...field} name="phone" defaultCountry="NL" />}
    </FormField>
  )
}

/** In an action form: posted as E.164 under `name`; the action rejects a fictional number range. */
export default function PhoneInputForm() {
  const [posted, setPosted] = React.useState<string>()
  return (
    <ActionForm
      action={validated(
        {
          phone: ([phone = ""]) =>
            phone.startsWith("+3197")
              ? "Numbers starting with 097 cannot receive SMS."
              : undefined,
        },
        setPosted
      )}
      submit="Save"
      className="w-full max-w-sm"
    >
      <PhoneField />
      {posted && (
        <code className="text-xs text-muted-foreground">{posted}</code>
      )}
    </ActionForm>
  )
}
