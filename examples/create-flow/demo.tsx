"use client"

import { CreateFlow } from "@/components/opngw/create-flow"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { save } from "../action-form/actions"

export default function CreateFlowDemo() {
  return (
    <>
      <CreateFlow
        title="New application"
        description="Deploy an image or a repository."
        context="Acme · production"
        cancelHref="#"
        onDone={() => {}}
        action={save}
        submit="Create"
        steps={[
          {
            value: "general",
            label: "General",
            description: "Name the application.",
            content: (
              <Field>
                <FieldLabel htmlFor="app-name">Name</FieldLabel>
                <Input id="app-name" name="name" placeholder="shop" required />
                <FieldDescription>
                  Lowercase letters, digits and dashes.
                </FieldDescription>
              </Field>
            ),
          },
          {
            value: "source",
            label: "Source",
            description: "Where the code comes from.",
            content: (
              <Field>
                <FieldLabel htmlFor="app-image">Image</FieldLabel>
                <Input
                  id="app-image"
                  name="image"
                  placeholder="ghcr.io/acme/shop:latest"
                />
              </Field>
            ),
          },
          {
            value: "route",
            label: "Route",
            content: (
              <Field>
                <FieldLabel htmlFor="app-host">Host</FieldLabel>
                <Input
                  id="app-host"
                  name="host"
                  placeholder="shop.example.com"
                />
              </Field>
            ),
          },
        ]}
      />
    </>
  )
}
