"use client"

import * as React from "react"

import { DbStudio } from "@/components/opngw/db-studio"
import { Badge } from "@/components/ui/badge"
import { createMockStudio } from "@/examples/studio"

/**
 * A read-only studio on production data: without `onCommit` the grid cannot edit, without
 * `onRunSql` there is no SQL view; it opens on the deployments, 25 rows per page.
 */
export default function DbStudioReadOnly() {
  const [db] = React.useState(() => createMockStudio())
  return (
    <div className="h-svh">
      <DbStudio
        name="acme-prod"
        header={<Badge variant="destructive">PROD · read-only</Badge>}
        schema={db.schema()}
        defaultTable="deployments"
        pageSize={25}
        onLoadRows={db.loadRows}
        locale="en-GB"
      />
    </div>
  )
}
