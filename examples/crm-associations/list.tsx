"use client"

import * as React from "react"

import { CrmAssociations } from "@/components/opngw/crm-associations"
import { associationSections } from "@/examples/crm"

/** The dense list variant with custom role names (German) and remove only. */
export default function CrmAssociationsList() {
  const [sections, setSections] = React.useState(() =>
    associationSections("contact")
  )
  return (
    <CrmAssociations
      className="w-full max-w-md"
      variant="list"
      sections={sections}
      roles={[
        {
          value: "decision-maker",
          label: "Entscheider",
          tone: "bg-primary/10 text-primary",
        },
        {
          value: "champion",
          label: "Fürsprecher",
          tone: "bg-success/10 text-success",
        },
      ]}
      labels={{
        add: "Hinzufügen",
        empty: "Keine verknüpften Datensätze.",
        remove: "Verknüpfung entfernen",
      }}
      onRemove={(type, id) =>
        setSections((l) =>
          l.map((s) =>
            s.type === type
              ? { ...s, items: s.items.filter((i) => i.id !== id) }
              : s
          )
        )
      }
    />
  )
}
