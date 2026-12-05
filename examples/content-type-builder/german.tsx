"use client"

import { ContentTypeBuilder } from "@/components/opngw/content-type-builder"
import { CMS_TYPES } from "@/examples/cms"

/** Labels passed in German: every visible string of the builder is a prop. */
export default function ContentTypeBuilderGerman() {
  return (
    <ContentTypeBuilder
      className="w-full"
      defaultTypes={CMS_TYPES.slice(2, 5)}
      typeLabels={{
        text: "Text",
        number: "Zahl",
        media: "Medien",
        color: "Farbe",
        boolean: "Ja/Nein",
        richtext: "Formatierter Text",
      }}
      labels={{
        title: "Inhaltsmodell",
        collections: "Sammlungen",
        singletons: "Einzeltypen",
        newType: "Neuer Inhaltstyp",
        fields: "Felder",
        advanced: "Erweitert",
        addField: "Feld hinzufügen",
        required: "Pflichtfeld",
        localized: "Lokalisiert",
        unique: "Eindeutig",
      }}
    />
  )
}
