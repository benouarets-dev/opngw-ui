"use client"

import * as React from "react"

import { ActionForm, useFieldError } from "@/components/opngw/action-form"
import { FormField } from "@/components/opngw/form-field"
import { NumberInput } from "@/components/opngw/number-input"
import { validated } from "@/examples/action-form/validate"

function ReplicasField() {
  const error = useFieldError("replicas")
  return (
    <FormField
      label="Replicas"
      required
      description="Between 1 and 20 instances."
      error={error}
    >
      {(field) => <NumberInput {...field} name="replicas" min={1} max={20} />}
    </FormField>
  )
}

/**
 * In an action form: the plain number is posted under `name`, an empty field stops the submit
 * (`required`) and the action rejects an odd count for a quorum with a field error.
 */
export default function NumberInputForm() {
  const [posted, setPosted] = React.useState<string>()
  return (
    <ActionForm
      action={validated(
        {
          replicas: ([n]) =>
            Number(n) > 1 && Number(n) % 2 === 0
              ? "Use an odd count, so a quorum is possible."
              : undefined,
        },
        setPosted
      )}
      submit="Scale"
      className="w-full max-w-xs"
    >
      <ReplicasField />
      {posted && (
        <code className="text-xs text-muted-foreground">{posted}</code>
      )}
    </ActionForm>
  )
}
