"use client"

import * as React from "react"

import { ActionForm, useFieldError } from "@/components/opngw/action-form"
import { FormField } from "@/components/opngw/form-field"
import { Rating } from "@/components/opngw/rating"
import { validated } from "@/examples/action-form/validate"

function ScoreField() {
  const error = useFieldError("score")
  return (
    <FormField label="How was the migration?" required error={error}>
      {(field) => <Rating {...field} name="score" />}
    </FormField>
  )
}

/** In an action form: no star stops the submit (`required`); the action answers with `fieldErrors`. */
export default function RatingForm() {
  const [posted, setPosted] = React.useState<string>()
  return (
    <ActionForm
      action={validated(
        {
          score: ([score]) =>
            Number(score) <= 2
              ? "Ratings under three stars go to support; please open a ticket."
              : undefined,
        },
        setPosted
      )}
      submit="Send feedback"
      className="w-full max-w-sm"
    >
      <ScoreField />
      {posted && (
        <code className="text-xs text-muted-foreground">{posted}</code>
      )}
    </ActionForm>
  )
}
