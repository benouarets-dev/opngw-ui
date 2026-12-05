import { DatabaseIcon } from "lucide-react"

import { BindingList } from "@/components/opngw/binding-list"

/** A single component with an external resource and a very long binding name, then no bindings. */
export default function BindingListEmpty() {
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
      <div className="overflow-hidden rounded-lg border bg-card text-sm">
        <BindingList
          groups={[
            {
              bindings: [
                {
                  name: "ANALYTICS_WAREHOUSE_READ_REPLICA",
                  kind: "PostgreSQL 18",
                  target: {
                    label: "warehouse-eu-central-replica",
                    href: "#",
                    icon: DatabaseIcon,
                  },
                },
                { name: "STRIPE", kind: "HTTP API" },
              ],
            },
          ]}
        />
      </div>
      <div className="overflow-hidden rounded-lg border bg-card text-sm">
        <BindingList groups={[{ bindings: [] }]} addHref="#" />
      </div>
    </div>
  )
}
