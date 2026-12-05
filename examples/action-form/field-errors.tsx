"use client"

import { ActionForm, useFieldError } from "@/components/opngw/action-form"
import { FormField } from "@/components/opngw/form-field"
import { Input } from "@/components/ui/input"
import { validated } from "@/examples/action-form/validate"

function Fields() {
  const name = useFieldError("name")
  const slug = useFieldError("slug")
  return (
    <>
      <FormField label="Name" required error={name}>
        {(field) => <Input {...field} name="name" defaultValue="Acme Shop" />}
      </FormField>
      <FormField
        label="Slug"
        required
        description="Lower-case letters, digits and dashes. “shop” is taken."
        error={slug}
      >
        {(field) => <Input {...field} name="slug" defaultValue="shop" />}
      </FormField>
    </>
  )
}

/**
 * Field errors from the action: return `{ fieldErrors: { slug: "…" } }`, read them with
 * `useFieldError(name)` inside the form; the first invalid field gets the focus and the typed
 * values stay.
 */
export default function ActionFormFieldErrors() {
  return (
    <ActionForm
      action={validated({
        name: ([v = ""]) =>
          v.trim().length < 3 ? "At least 3 characters." : undefined,
        slug: ([v = ""]) =>
          v === "shop"
            ? "This slug is already taken."
            : /^[a-z0-9-]+$/.test(v)
              ? undefined
              : "Use only a–z, 0–9 and -.",
      })}
      submit="Create project"
      pendingLabel="Creating…"
      className="w-full max-w-sm"
    >
      <Fields />
    </ActionForm>
  )
}
