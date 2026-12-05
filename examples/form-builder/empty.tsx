"use client"

import { FormBuilder } from "@/components/opngw/form-builder"

/** A new newsletter form, starting empty; German field type names. */
export default function FormBuilderEmpty() {
  return (
    <FormBuilder
      className="w-full"
      labels={{
        fieldTypes: {
          text: "Text",
          email: "E-Mail",
          textarea: "Langer Text",
          number: "Zahl",
          select: "Auswahl",
          radio: "Optionsfelder",
          checkbox: "Kontrollkästchen",
          date: "Datum",
          file: "Datei",
          consent: "Einwilligung",
          heading: "Überschrift",
        },
      }}
      defaultForm={{
        id: "newsletter",
        name: "Newsletter",
        submitLabel: "Anmelden",
        successMessage: "Bitte bestätige deine E-Mail-Adresse.",
        fields: [],
        spam: {
          honeypot: true,
          minSeconds: 2,
          rateLimit: 3,
          captcha: "none",
          blockedWords: [],
          notify: [],
        },
      }}
    />
  )
}
