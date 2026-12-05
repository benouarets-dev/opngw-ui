"use client"

import * as React from "react"

import { ActionForm, useFieldError } from "@/components/opngw/action-form"
import { FormField } from "@/components/opngw/form-field"
import { RadioCards } from "@/components/opngw/radio-cards"
import { validated } from "@/examples/action-form/validate"
import { planChoices } from "@/examples/standard"

function PlanField() {
  const error = useFieldError("plan")
  return (
    <FormField label="Plan" required error={error}>
      {(field) => (
        <RadioCards {...field} name="plan" choices={planChoices} columns={3} />
      )}
    </FormField>
  )
}

/**
 * In an action form: native radios post the value under `name` and `required` stops the submit
 * until a card is chosen; the action refuses one plan with a field error.
 */
export default function RadioCardsForm() {
  const [posted, setPosted] = React.useState<string>()
  return (
    <ActionForm
      action={validated(
        {
          plan: ([plan]) =>
            plan === "scale"
              ? "Scale needs a verified payment method."
              : undefined,
        },
        setPosted
      )}
      submit="Continue"
      className="w-full"
    >
      <PlanField />
      {posted && (
        <code className="text-xs text-muted-foreground">{posted}</code>
      )}
    </ActionForm>
  )
}
