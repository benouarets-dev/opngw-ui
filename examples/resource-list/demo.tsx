import { BoxIcon } from "lucide-react"

import { ResourceCard } from "@/components/opngw/resource-grid"
import { ResourceList } from "@/components/opngw/resource-list"
import { StatusDot } from "@/components/opngw/status-badge"
import { ViewToggle } from "@/components/opngw/view-toggle"

const apps = ["shop", "admin", "docs"]

/** The grid view: the same rows as cards. */
export default function ResourceListDemo() {
  return (
    <div className="w-full text-sm">
      <ResourceList
        view="grid"
        toolbar={
          <div className="ml-auto">
            <ViewToggle view="grid" href={(v) => `?view=${v}`} />
          </div>
        }
        columns={[{ id: "name", header: "Name" }]}
        rows={apps.map((id) => ({ id, cells: { name: id } }))}
        cards={apps.map((id) => (
          <ResourceCard
            key={id}
            href="#"
            icon={BoxIcon}
            title={id}
            status={<StatusDot tone="success" />}
            meta={`${id}.example.com`}
          />
        ))}
        empty="No applications yet"
      />
    </div>
  )
}
