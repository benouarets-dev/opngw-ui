"use client"

import * as React from "react"

import { ActionForm, useFieldError } from "@/components/opngw/action-form"
import { DateRangePicker } from "@/components/opngw/date-range-picker"
import { FormField } from "@/components/opngw/form-field"
import { validated } from "@/examples/action-form/validate"
import { TODAY } from "@/examples/scheduling"

function WindowField() {
  const error = useFieldError("window")
  return (
    <FormField label="Maintenance window" required error={error}>
      {(field) => <DateRangePicker {...field} name="window" today={TODAY} />}
    </FormField>
  )
}

/** In an action form: start and end are posted under `name`; windows over 14 days are refused. */
export default function DateRangePickerForm() {
  const [posted, setPosted] = React.useState<string>()
  return (
    <ActionForm
      action={validated(
        {
          window: ([from = "", to = ""]) =>
            (Date.parse(to) - Date.parse(from)) / 86_400_000 > 13
              ? "A window can last 14 days at most."
              : undefined,
        },
        setPosted
      )}
      submit="Schedule"
      className="w-full max-w-sm"
    >
      <WindowField />
      {posted && (
        <code className="text-xs text-muted-foreground">{posted}</code>
      )}
    </ActionForm>
  )
}
