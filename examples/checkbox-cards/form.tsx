"use client"

import * as React from "react"

import { ActionForm, useFieldError } from "@/components/opngw/action-form"
import { CheckboxCards } from "@/components/opngw/checkbox-cards"
import { FormField } from "@/components/opngw/form-field"
import { validated } from "@/examples/action-form/validate"
import { channelChoices } from "@/examples/standard"

function ChannelsField() {
  const error = useFieldError("channels")
  return (
    <FormField
      label="Alert channels"
      required
      description="At least one channel."
      error={error}
    >
      {(field) => (
        <CheckboxCards
          {...field}
          name="channels"
          choices={channelChoices}
          columns={3}
        />
      )}
    </FormField>
  )
}

/** In an action form: every checked value is posted, `required` wants one, the action checks more. */
export default function CheckboxCardsForm() {
  const [posted, setPosted] = React.useState<string>()
  return (
    <ActionForm
      action={validated(
        {
          channels: (values) =>
            values.length === 1 && values[0] === "email"
              ? "Add a second channel for critical alerts."
              : undefined,
        },
        setPosted
      )}
      submit="Save"
      className="w-full"
    >
      <ChannelsField />
      {posted && (
        <code className="text-xs text-muted-foreground">{posted}</code>
      )}
    </ActionForm>
  )
}
