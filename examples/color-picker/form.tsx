"use client"

import * as React from "react"

import { ActionForm, useFieldError } from "@/components/opngw/action-form"
import { ColorPicker } from "@/components/opngw/color-picker"
import { FormField } from "@/components/opngw/form-field"
import { validated } from "@/examples/action-form/validate"

function AccentField() {
  const error = useFieldError("accent")
  return (
    <FormField
      label="Accent colour"
      required
      description="Used for buttons on the status page."
      error={error}
    >
      {(field) => <ColorPicker {...field} name="accent" recentKey={null} />}
    </FormField>
  )
}

/** In an action form: `required` stops an empty submit; too light a colour is a field error. */
export default function ColorPickerForm() {
  const [posted, setPosted] = React.useState<string>()
  return (
    <ActionForm
      action={validated(
        {
          accent: ([hex = ""]) =>
            ["#eab308", "#f59e0b", "#84cc16"].includes(hex)
              ? "Too light for white button text."
              : undefined,
        },
        setPosted
      )}
      submit="Save"
      className="w-full max-w-xs"
    >
      <AccentField />
      {posted && (
        <code className="text-xs text-muted-foreground">{posted}</code>
      )}
    </ActionForm>
  )
}
