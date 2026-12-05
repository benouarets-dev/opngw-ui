"use client"

import { CreateFlow } from "@/components/opngw/create-flow"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { fail } from "../action-form/actions"

/**
 * Two steps in German, and an action that fails on submit: the error shows on the last step
 * and the flow stays open, so the name can be changed.
 */
export default function CreateFlowGermanFailing() {
  return (
    <CreateFlow
      title="Neuer Bucket"
      description="Speicher für Dateien und Sicherungen."
      context="Larkspur · Produktion"
      cancelHref="#"
      onDone={() => {}}
      action={fail}
      submit="Anlegen"
      labels={{
        confirmTitle: "Sind Sie sicher?",
        cancel: "Abbrechen",
        saved: "Gespeichert",
        secretTitle: "Geheimer Wert",
        secretDescription: "Jetzt kopieren – er wird nur einmal angezeigt.",
        downloadOnce:
          "Speichern Sie die Datei jetzt – sie wird nur einmal angeboten.",
        copy: "Kopieren",
        back: "Zurück",
        next: "Weiter",
        done: "Fertig",
        close: "Schließen",
      }}
      steps={[
        {
          value: "name",
          label: "Name",
          description: "Wie der Bucket heißt.",
          content: (
            <Field>
              <FieldLabel htmlFor="bucket-name">Name</FieldLabel>
              <Input
                id="bucket-name"
                name="name"
                defaultValue="belege"
                required
              />
            </Field>
          ),
        },
        {
          value: "region",
          label: "Region",
          content: (
            <Field>
              <FieldLabel htmlFor="bucket-region">Region</FieldLabel>
              <Input
                id="bucket-region"
                name="region"
                defaultValue="eu-central"
              />
            </Field>
          ),
        },
      ]}
    />
  )
}
