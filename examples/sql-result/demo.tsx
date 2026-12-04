import { SqlResultTable } from "@/components/opngw/sql-result"

import { orders } from "./data"

export default function SqlResultDemo() {
  return (
    <div className="max-h-96 w-full overflow-auto rounded-lg border">
      <SqlResultTable result={orders} types empty="No rows." />
    </div>
  )
}
