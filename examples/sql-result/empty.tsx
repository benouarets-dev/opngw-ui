import { SqlResultTable } from "@/components/opngw/sql-result"

import { orders } from "./data"

/** A result without rows: the empty state instead of the table. */
export default function SqlResultEmpty() {
  return (
    <div className="w-full rounded-lg border">
      <SqlResultTable
        result={{ ...orders, rows: [], row_count: 0 }}
        empty="No rows."
      />
    </div>
  )
}
