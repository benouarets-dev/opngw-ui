"use client"

import * as React from "react"

import { ActionForm, useFieldError } from "@/components/opngw/action-form"
import { FormField } from "@/components/opngw/form-field"
import { TagInput } from "@/components/opngw/tag-input"
import { validated } from "@/examples/action-form/validate"

function DomainsField() {
  const error = useFieldError("domains")
  return (
    <FormField
      label="Allowed domains"
      required
      description="Enter or comma adds a domain."
      error={error}
    >
      {(field) => (
        <TagInput
          {...field}
          name="domains"
          defaultValue={["example.com"]}
          validate={(v) =>
            /^[a-z0-9.-]+\.[a-z]{2,}$/.test(v) ? undefined : "Not a domain."
          }
        />
      )}
    </FormField>
  )
}

/**
 * In an action form: every tag is posted under `name`, `required` stops a submit without tags,
 * `validate` rejects a typed value at once and the action adds its own field error.
 */
export default function TagInputForm() {
  const [posted, setPosted] = React.useState<string>()
  return (
    <ActionForm
      action={validated(
        {
          domains: (values) =>
            values.some((v) => v.endsWith(".invalid"))
              ? "“.invalid” domains cannot be verified."
              : undefined,
        },
        setPosted
      )}
      submit="Save"
      className="w-full max-w-sm"
    >
      <DomainsField />
      {posted && (
        <code className="text-xs text-muted-foreground">{posted}</code>
      )}
    </ActionForm>
  )
}
