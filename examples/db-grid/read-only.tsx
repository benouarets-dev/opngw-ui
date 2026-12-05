"use client"

import * as React from "react"

import { DbGrid, type DbGridSort } from "@/components/opngw/db-grid"
import { createMockStudio } from "@/examples/studio"

/**
 * The deployments as a read-only view: no editing or row actions, sorting from the header
 * menus, and "Reload" dims the grid while `loading` is set.
 */
export default function DbGridReadOnly() {
  const [db] = React.useState(() => createMockStudio())
  const [sort, setSort] = React.useState<DbGridSort[]>([
    { column: "created_at", direction: "desc" },
  ])
  const [loading, setLoading] = React.useState(false)
  const table = db.schema().tables.find((t) => t.name === "deployments")!
  const rows = db.rows("deployments").slice(0, 25)
  return (
    <div className="flex h-[420px] w-full flex-col overflow-hidden rounded-lg border">
      <DbGrid
        table={table}
        rows={rows}
        readOnly
        sort={sort}
        onSortChange={setSort}
        loading={loading}
        actions={
          <button
            type="button"
            className="text-xs text-muted-foreground hover:text-foreground"
            onClick={() => {
              setLoading(true)
              window.setTimeout(() => setLoading(false), 1200)
            }}
          >
            Reload
          </button>
        }
        footer={
          <p className="border-t px-3 py-2 text-xs text-muted-foreground">
            Rows 1–25, sorted by {sort[0]?.column ?? "id"}
          </p>
        }
      />
    </div>
  )
}
