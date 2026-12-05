"use client"

import * as React from "react"

import { DbSchemaDiagram } from "@/components/opngw/db-schema-diagram"
import { STUDIO_SCHEMA } from "@/examples/studio"

/**
 * The schema of a database as an ER diagram: six related tables with their columns, primary and
 * foreign keys and a line per foreign key, laid out in layers. Drag to pan, ⌘ + scroll to zoom;
 * a click on a table marks it (in the studio it opens the table).
 */
export default function DbStudioSchemaBlock() {
  const [active, setActive] = React.useState<string | undefined>("deployments")
  return (
    <div className="flex h-svh flex-col">
      <DbSchemaDiagram
        schema={STUDIO_SCHEMA}
        activeTable={active}
        onOpenTable={setActive}
      />
    </div>
  )
}
