"use client"

import * as React from "react"

import { DbStudio, type StudioSavedQuery } from "@/components/opngw/db-studio"
import { Badge } from "@/components/ui/badge"
import { createMockStudio, STUDIO_SAVED_QUERIES } from "@/examples/studio"

/**
 * A database studio as a DEV editor (Prisma / Drizzle Studio style) on an in-memory PostgreSQL
 * mock of six related tables: open tables in tabs, filter and sort, edit cells and save the
 * buffered changes (constraint errors stay on their rows), add, duplicate and delete rows, follow
 * foreign keys and relations, run SQL with history and saved queries, and open the schema
 * diagram. ⌘K switches tables.
 */
export default function DbStudioBlock() {
  const [db] = React.useState(() => createMockStudio())
  const [schema, setSchema] = React.useState(() => db.schema())
  const [saved, setSaved] =
    React.useState<StudioSavedQuery[]>(STUDIO_SAVED_QUERIES)
  return (
    <div className="h-svh">
      <DbStudio
        name="acme-dev"
        header={<Badge variant="secondary">DEV</Badge>}
        schema={schema}
        defaultTable="users"
        historyKey="opngw-ui-demo-db-studio-history"
        onLoadRows={db.loadRows}
        onCommit={async (changes) => {
          const result = await db.commit(changes)
          setSchema(db.schema())
          return result
        }}
        onRunSql={async (request) => {
          const result = await db.runSql(request)
          if (request.write) setSchema(db.schema())
          return result
        }}
        savedQueries={saved}
        onSaveQuery={(query) =>
          setSaved((list) => [...list, { id: `q${list.length + 1}`, ...query }])
        }
        onDeleteQuery={(id) =>
          setSaved((list) => list.filter((query) => query.id !== id))
        }
      />
    </div>
  )
}
