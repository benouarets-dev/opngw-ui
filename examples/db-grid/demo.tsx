"use client"

import * as React from "react"

import { DbGrid } from "@/components/opngw/db-grid"
import { createMockStudio } from "@/examples/studio"

/**
 * The users of the mock database: edit cells (Enter or typing), add, duplicate and delete rows,
 * then save; a duplicate e-mail comes back as an error on its row.
 */
export default function DbGridDemo() {
  const [db] = React.useState(() => createMockStudio())
  const [rows, setRows] = React.useState(() => db.rows("users"))
  const table = db.schema().tables.find((t) => t.name === "users")!
  return (
    <div className="flex h-[480px] w-full flex-col overflow-hidden rounded-lg border">
      <DbGrid
        table={table}
        rows={rows}
        onCommit={async (changes) => {
          const result = await db.commit(changes)
          setRows(db.rows("users"))
          return result
        }}
      />
    </div>
  )
}
