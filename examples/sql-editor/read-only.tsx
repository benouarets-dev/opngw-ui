"use client"

import { SqlEditor } from "@/components/opngw/sql-editor"

import { runStatement } from "./actions"

/** Without the right to write: no write switch and no role choice, every run is read-only. */
export default function SqlEditorReadOnly() {
  return (
    <div className="flex h-96 w-full flex-col overflow-hidden rounded-lg border">
      <SqlEditor
        action={runStatement}
        initialSql="DELETE FROM orders WHERE status = 'pending';"
        canWrite={false}
      />
    </div>
  )
}
