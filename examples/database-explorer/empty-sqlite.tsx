"use client"

import { DatabaseExplorer } from "@/components/opngw/database-explorer"
import { SqlEditor } from "@/components/opngw/sql-editor"
import { runStatement } from "@/examples/sql-editor/actions"
import { BASE, MockConsole } from "@/blocks/mock"

/**
 * A new SQLite database: one schema, so no schema list, no tables yet, and the SQL editor
 * open with a first CREATE TABLE to run.
 */
export default function DatabaseExplorerEmptySqlite() {
  return (
    <MockConsole pathname={`${BASE}/databases`} bare>
      <DatabaseExplorer
        name="bakery-orders"
        backHref={`${BASE}/databases`}
        sqlHref="#"
        sqlActive
        tables={[]}
      >
        <SqlEditor
          action={runStatement}
          initialSql={`CREATE TABLE orders (\n  id INTEGER PRIMARY KEY,\n  customer TEXT NOT NULL,\n  total_cents INTEGER NOT NULL,\n  created_at TEXT DEFAULT CURRENT_TIMESTAMP\n);`}
          canWrite
        />
      </DatabaseExplorer>
    </MockConsole>
  )
}
