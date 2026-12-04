import { BoxIcon } from "lucide-react"

import { DataTable } from "@/components/opngw/data-table"
import { Button } from "@/components/ui/button"

/** No rows: the empty state with its action instead of the table. */
export default function DataTableEmpty() {
  return (
    <div className="w-full">
      <DataTable
        columns={[{ id: "name", header: "Name" }]}
        rows={[]}
        empty="No applications yet"
        emptyIcon={BoxIcon}
        emptyDescription="Deploy an image or connect a repository."
        emptyAction={<Button>New application</Button>}
      />
    </div>
  )
}
