"use client"

import * as React from "react"

import { ActionForm, useFieldError } from "@/components/opngw/action-form"
import { FormField } from "@/components/opngw/form-field"
import { NumberInput } from "@/components/opngw/number-input"
import { SelectBox } from "@/components/opngw/select-box"
import { TagInput } from "@/components/opngw/tag-input"
import { Input } from "@/components/ui/input"
import { validated } from "@/examples/action-form/validate"
import { regions } from "@/examples/standard"

function Fields() {
  const [name, setName] = React.useState("")
  const errors = {
    name: useFieldError("name"),
    region: useFieldError("region"),
    memory: useFieldError("memory"),
  }
  return (
    <>
      <FormField
        label="Name"
        required
        error={errors.name}
        count={name.length}
        maxLength={24}
      >
        {(field) => (
          <Input
            {...field}
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        )}
      </FormField>
      <FormField label="Region" required error={errors.region}>
        {(field) => <SelectBox {...field} name="region" options={regions} />}
      </FormField>
      <FormField
        label="Memory"
        description="In MB, steps of 128."
        error={errors.memory}
      >
        {(field) => (
          <NumberInput
            {...field}
            name="memory"
            defaultValue={512}
            min={128}
            max={8192}
            step={128}
            unit="MB"
          />
        )}
      </FormField>
      <FormField label="Labels" optional>
        {(field) => <TagInput {...field} name="labels" />}
      </FormField>
    </>
  )
}

/**
 * A whole form: every forms item takes the render prop's wiring (`id`, label, description,
 * `aria-invalid`, `required`), posts under its `name` and shows the action's field errors.
 */
export default function FormFieldForm() {
  const [posted, setPosted] = React.useState<string>()
  return (
    <ActionForm
      action={validated(
        {
          name: ([v = ""]) =>
            v.length > 24 ? "At most 24 characters." : undefined,
          memory: ([v]) =>
            Number(v) > 4096 ? "Your plan allows up to 4096 MB." : undefined,
        },
        setPosted
      )}
      submit="Create service"
      className="w-full max-w-sm"
    >
      <Fields />
      {posted && (
        <code className="text-xs text-muted-foreground">{posted}</code>
      )}
    </ActionForm>
  )
}
