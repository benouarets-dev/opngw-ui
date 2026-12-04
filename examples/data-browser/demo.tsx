import { DataBrowser } from "@/components/opngw/data-browser"
import { orders } from "@/examples/sql-result/data"

/** The second page of a table with 12 rows per page. */
export default function DataBrowserDemo() {
  return (
    <div className="flex h-[28rem] w-full flex-col overflow-hidden rounded-lg border">
      <DataBrowser
        result={orders}
        page={2}
        perPage={12}
        pageHref={(page) => `?page=${page}`}
      />
    </div>
  )
}
