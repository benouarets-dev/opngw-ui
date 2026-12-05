"use client"

import { DbSchemaDiagram } from "@/components/opngw/db-schema-diagram"
import { STUDIO_SCHEMA } from "@/examples/studio"

const SCHEMA = {
  ...STUDIO_SCHEMA,
  tables: STUDIO_SCHEMA.tables.filter((t) =>
    ["teams", "users", "api_keys"].includes(t.name)
  ),
  relations: undefined,
}

/**
 * Three tables of the auth part only, "users" marked, read-only (no `onOpenTable`) and with
 * German labels and `de-DE` counts.
 */
export default function DbSchemaDiagramSubsetGerman() {
  return (
    <div className="flex h-[360px] w-full flex-col overflow-hidden rounded-lg border">
      <DbSchemaDiagram
        schema={SCHEMA}
        activeTable="users"
        locale="de-DE"
        labels={{
          diagram: "Schema-Diagramm",
          zoomIn: "Vergrößern",
          zoomOut: "Verkleinern",
          fit: "Einpassen",
          openTable: "{table} öffnen",
          rows: "{count} Zeilen",
          hint: "Ziehen zum Verschieben, ⌘ + Scrollen oder +/− zum Zoomen, 0 zum Einpassen.",
        }}
      />
    </div>
  )
}
