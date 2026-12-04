import { TableStructure } from "@/components/opngw/data-browser"
import { orderColumns } from "@/examples/sql-result/data"

/** The columns of a table: primary key first, type, nullability and default. */
export default function DataBrowserStructure() {
  return (
    <div className="flex w-full flex-col overflow-hidden rounded-lg border">
      <TableStructure columns={orderColumns} />
    </div>
  )
}
