"use client"

import * as React from "react"

import { DbRelations } from "@/components/opngw/db-relations"
import { createMockStudio } from "@/examples/studio"

/**
 * A user's relations in German with links instead of buttons (`hrefFor`); counting fails, so
 * each "has many" row says it could not count.
 */
export default function DbRelationsCountFailed() {
  const [db] = React.useState(() => createMockStudio())
  const user = db.rows("users")[0]
  return (
    <DbRelations
      schema={db.schema()}
      table="users"
      row={user}
      onCount={() => Promise.reject(new Error("timeout"))}
      hrefFor={(target) => `#${target.table}`}
      locale="de-DE"
      labels={{
        title: "Beziehungen",
        belongsTo: "Gehört zu",
        hasMany: "Hat viele",
        none: "Diese Tabelle hat keine Beziehungen.",
        open: "In {table} öffnen",
        failed: "Zählen fehlgeschlagen",
        noValue: "NULL",
      }}
      className="w-full max-w-md"
    />
  )
}
