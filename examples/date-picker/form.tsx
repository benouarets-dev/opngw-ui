"use client"

import * as React from "react"

import { DatePicker } from "@/components/opngw/date-picker"
import { Button } from "@/components/ui/button"
import { TODAY } from "@/examples/scheduling"

/** Inside a form the ISO date is posted under `name`; German input order (24.12.2026). */
export default function DatePickerForm() {
  const [posted, setPosted] = React.useState<string>()
  return (
    <form
      className="flex w-full max-w-xs flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setPosted(JSON.stringify(Object.fromEntries(data)))
      }}
    >
      <label className="text-sm font-medium" htmlFor="starts">
        Startdatum
      </label>
      <DatePicker
        label="Startdatum"
        name="starts"
        locale="de-DE"
        today={TODAY}
        required
        labels={{
          openCalendar: "Datum wählen",
          invalid: "Kein Datum. Zum Beispiel {example}.",
        }}
      />
      <Button type="submit" className="self-start">
        Submit
      </Button>
      {posted && (
        <code className="rounded-md bg-muted px-2 py-1 text-xs">{posted}</code>
      )}
    </form>
  )
}
