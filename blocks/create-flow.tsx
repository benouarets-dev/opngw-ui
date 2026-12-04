"use client"

import { SparklesIcon } from "lucide-react"

import { CreateFlow } from "@/components/opngw/create-flow"
import { OrgSwitcher } from "@/components/opngw/org-switcher"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { save } from "@/examples/action-form/actions"

import { MockLink, ORGANIZATIONS } from "./mock"

/** The create page of an application: its own route without sidebar, one step at a time. */
export default function CreateFlowBlock() {
  return (
    <CreateFlow
      title="New application"
      description="Deploy an image or a repository to this tenant."
      cancelHref="#"
      linkAs={MockLink}
      onDone={() => {}}
      brand={
        <OrgSwitcher
          organizations={ORGANIZATIONS}
          current="acme-production"
          plain
        />
      }
      actions={
        <Button variant="ghost" size="sm" disabled>
          <SparklesIcon data-icon="inline-start" />
          Ask AI
        </Button>
      }
      action={save}
      submit="Create application"
      steps={[
        {
          value: "general",
          label: "General",
          description: "Name the application and choose its environment.",
          content: (
            <>
              <Field>
                <FieldLabel htmlFor="block-name">Name</FieldLabel>
                <Input
                  id="block-name"
                  name="name"
                  defaultValue="shop"
                  required
                />
                <FieldDescription>
                  Lowercase letters, digits and dashes.
                </FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="block-env">Environment</FieldLabel>
                <NativeSelect
                  id="block-env"
                  name="environment"
                  defaultValue="production"
                >
                  <NativeSelectOption value="production">
                    production
                  </NativeSelectOption>
                  <NativeSelectOption value="staging">
                    staging
                  </NativeSelectOption>
                </NativeSelect>
              </Field>
            </>
          ),
        },
        {
          value: "source",
          label: "Source",
          description: "An image from a registry, or a connected repository.",
          content: (
            <Field>
              <FieldLabel htmlFor="block-image">Image</FieldLabel>
              <Input
                id="block-image"
                name="image"
                placeholder="ghcr.io/acme/shop:latest"
              />
            </Field>
          ),
        },
        {
          value: "route",
          label: "Route",
          description: "Where the application answers.",
          content: (
            <Field>
              <FieldLabel htmlFor="block-host">Host</FieldLabel>
              <Input
                id="block-host"
                name="host"
                placeholder="shop.acme.example"
              />
            </Field>
          ),
        },
        {
          value: "review",
          label: "Review",
          content: (
            <p className="text-sm text-muted-foreground">
              shop is deployed to production with one replica and answers on
              shop.acme.example.
            </p>
          ),
        },
      ]}
    />
  )
}
