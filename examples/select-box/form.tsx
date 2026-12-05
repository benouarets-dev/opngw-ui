"use client"

import * as React from "react"

import { ActionForm, useFieldError } from "@/components/opngw/action-form"
import { FormField } from "@/components/opngw/form-field"
import { SelectBox } from "@/components/opngw/select-box"
import { validated } from "@/examples/action-form/validate"
import { regions } from "@/examples/standard"

function RegionField() {
  const error = useFieldError("region")
  return (
    <FormField
      label="Region"
      required
      description="Where the database runs."
      error={error}
    >
      {(field) => (
        <SelectBox {...field} name="region" options={regions} searchable />
      )}
    </FormField>
  )
}

/**
 * In an action form: `name` posts the value, `required` stops an empty submit, and the action's
 * `fieldErrors` show under the field (Dublin is full) and move the focus back to it.
 */
export default function SelectBoxForm() {
  const [posted, setPosted] = React.useState<string>()
  return (
    <ActionForm
      action={validated(
        {
          region: ([region]) =>
            region === "eu-west"
              ? "Dublin is full this month. Pick another region."
              : undefined,
        },
        setPosted
      )}
      submit="Create database"
      pendingLabel="Creating…"
      className="w-full max-w-sm"
    >
      <RegionField />
      {posted && (
        <code className="text-xs text-muted-foreground">{posted}</code>
      )}
    </ActionForm>
  )
}
