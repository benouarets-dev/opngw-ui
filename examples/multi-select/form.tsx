"use client"

import * as React from "react"

import { ActionForm, useFieldError } from "@/components/opngw/action-form"
import { FormField } from "@/components/opngw/form-field"
import { MultiSelect } from "@/components/opngw/multi-select"
import { validated } from "@/examples/action-form/validate"
import { scopes } from "@/examples/standard"

function ScopesField() {
  const error = useFieldError("scopes")
  return (
    <FormField
      label="Scopes"
      required
      description="What the token may do; at most three."
      error={error}
    >
      {(field) => (
        <MultiSelect
          {...field}
          name="scopes"
          options={scopes}
          maxSelected={3}
          searchable
        />
      )}
    </FormField>
  )
}

/**
 * In an action form: every value is posted under `name`, `required` stops an empty submit, and a
 * server check (no deploy without read access) answers with a field error.
 */
export default function MultiSelectForm() {
  const [posted, setPosted] = React.useState<string>()
  return (
    <ActionForm
      action={validated(
        {
          scopes: (values) =>
            values.includes("apps:deploy") && !values.includes("apps:read")
              ? "Deploying needs “Read applications” as well."
              : undefined,
        },
        setPosted
      )}
      submit="Create token"
      className="w-full max-w-sm"
    >
      <ScopesField />
      {posted && (
        <code className="text-xs text-muted-foreground">{posted}</code>
      )}
    </ActionForm>
  )
}
