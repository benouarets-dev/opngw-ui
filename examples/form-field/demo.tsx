"use client"

import * as React from "react"

import { FormField } from "@/components/opngw/form-field"
import { SelectBox } from "@/components/opngw/select-box"
import { Input } from "@/components/ui/input"
import { regions } from "@/examples/standard"

/** A text input with a counter and an error, and a select box wired by the render prop. */
export default function FormFieldDemo() {
  const [name, setName] = React.useState("shop web")
  const invalid = !/^[a-z0-9-]+$/.test(name)
  return (
    <div className="grid w-full max-w-sm gap-5">
      <FormField
        label="Name"
        required
        description="Lower-case letters, digits and dashes."
        error={invalid ? "Use only a–z, 0–9 and -." : undefined}
        count={name.length}
        maxLength={32}
      >
        {(field) => (
          <Input
            {...field}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        )}
      </FormField>
      <FormField label="Region" optional description="Where it runs.">
        {(field) => <SelectBox {...field} options={regions} searchable />}
      </FormField>
    </div>
  )
}
