"use client"

import * as React from "react"

import { DbSchemaDiagram } from "@/components/opngw/db-schema-diagram"
import { STUDIO_SCHEMA } from "@/examples/studio"

/** The mock database's tables and foreign keys; a click on a table marks it. */
export default function DbSchemaDiagramDemo() {
  const [active, setActive] = React.useState<string | undefined>()
  return (
    <div className="flex h-[520px] w-full flex-col overflow-hidden rounded-lg border">
      <DbSchemaDiagram
        schema={STUDIO_SCHEMA}
        activeTable={active}
        onOpenTable={setActive}
      />
    </div>
  )
}
