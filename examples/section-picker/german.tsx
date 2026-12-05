"use client"

import * as React from "react"

import { SectionPicker } from "@/components/opngw/section-picker"
import { SECTION_CATALOG } from "@/examples/sections"

const TYPES = ["cta", "pricing", "faq", "contact"]

/**
 * A narrowed catalog for a landing page editor in German: four section types, opened on
 * pricing, with German search, type and insert labels.
 */
export default function SectionPickerGerman() {
  const [last, setLast] = React.useState<string>()
  return (
    <div className="flex w-full flex-col gap-3">
      <SectionPicker
        catalog={SECTION_CATALOG.filter((e) => TYPES.includes(e.type))}
        defaultType="pricing"
        onInsert={(type, variant) => setLast(`${type} · ${variant}`)}
        labels={{
          search: "Abschnitte durchsuchen",
          searchPlaceholder: "Abschnitte durchsuchen …",
          types: "Abschnittstypen",
          all: "Alle",
          insert: "{type} einfügen: {variant}",
          noResults: "Keine Abschnitte zu „{query}“.",
          variants: "{n} Varianten",
        }}
        className="h-[32rem] [&>div:last-child]:overflow-y-auto"
      />
      <p role="status" className="text-sm text-muted-foreground">
        {last ? `Eingefügt: ${last}` : "Einen Abschnitt zum Einfügen wählen."}
      </p>
    </div>
  )
}
