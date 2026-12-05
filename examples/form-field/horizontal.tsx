"use client"

import { FormField } from "@/components/opngw/form-field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

/**
 * Settings rows with the label on the left (stacked on narrow screens), a label action and a
 * disabled field.
 */
export default function FormFieldHorizontal() {
  return (
    <div className="grid w-full max-w-2xl gap-6">
      <FormField
        orientation="horizontal"
        label="Display name"
        description="Shown to everyone in the organization."
      >
        {(field) => <Input {...field} defaultValue="Ada Lorenz" />}
      </FormField>
      <FormField
        orientation="horizontal"
        label="Bio"
        optional
        labelAction={
          <a href="#" className="text-muted-foreground hover:underline">
            Preview
          </a>
        }
      >
        {(field) => <Textarea {...field} rows={3} />}
      </FormField>
      <FormField
        orientation="horizontal"
        label="Organization ID"
        description="Set when the organization was created."
        disabled
      >
        {(field) => <Input {...field} defaultValue="org_8f2k1x" />}
      </FormField>
    </div>
  )
}
