"use client"

import { SqlEditor } from "@/components/opngw/sql-editor"

import { runStatement } from "./actions"

/** Run the statement as it is, or try a write (refused until Write is on) or `FROM missing`. */
export default function SqlEditorDemo() {
  return (
    <div className="flex h-[32rem] w-full flex-col overflow-hidden rounded-lg border">
      <SqlEditor
        action={runStatement}
        initialSql="SELECT * FROM public.orders ORDER BY id LIMIT 100;"
        canWrite
        roles={[
          { value: "app", label: "Application" },
          { value: "owner", label: "Owner" },
        ]}
      />
    </div>
  )
}
