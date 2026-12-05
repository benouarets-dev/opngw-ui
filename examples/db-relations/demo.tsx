"use client"

import * as React from "react"

import { DbRelations } from "@/components/opngw/db-relations"
import { createMockStudio } from "@/examples/studio"

/** The relations of one project: its team and owner, and its deployments and domains with counts. */
export default function DbRelationsDemo() {
  const [db] = React.useState(() => createMockStudio())
  const [opened, setOpened] = React.useState<string>()
  const schema = db.schema()
  const project = db.rows("projects")[0]
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <DbRelations
        schema={schema}
        table="projects"
        row={project}
        onCount={async (relation, row) => {
          const page = await db.loadRows({
            table: relation.target,
            query: {
              sort: [],
              filter: {
                id: "root",
                combinator: "and",
                items: relation.targetColumns.map((column, i) => ({
                  id: `c${i}`,
                  column,
                  operator: "eq" as const,
                  value: String(row[relation.columns[i]]),
                })),
              },
            },
            offset: 0,
            limit: 0,
          })
          return page.total ?? 0
        }}
        onOpen={(target) =>
          setOpened(
            `${target.table} where ${JSON.stringify(target.filter.items.map((c) => ("column" in c ? `${c.column} = ${c.value}` : "")))}`
          )
        }
      />
      {opened && (
        <p className="font-mono text-xs text-muted-foreground">
          Open: {opened}
        </p>
      )}
    </div>
  )
}
