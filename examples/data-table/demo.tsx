import { BoxIcon } from "lucide-react"

import { DataTable } from "@/components/opngw/data-table"
import { NameCell } from "@/components/opngw/name-cell"
import { StatusBadge } from "@/components/opngw/status-badge"

const apps = [
  {
    id: "shop",
    env: "production",
    status: "Live",
    tone: "success",
    replicas: 3,
  },
  {
    id: "admin",
    env: "production",
    status: "Building",
    tone: "warning",
    replicas: 1,
  },
  { id: "docs", env: "preview", status: "Failed", tone: "danger", replicas: 0 },
] as const

export default function DataTableDemo() {
  return (
    <div className="w-full text-sm">
      <DataTable
        columns={[
          { id: "name", header: "Name", sortable: true },
          { id: "env", header: "Environment", sortable: true },
          { id: "status", header: "Status" },
          {
            id: "replicas",
            header: "Replicas",
            align: "right",
            sortable: true,
          },
        ]}
        rows={apps.map((app) => ({
          id: app.id,
          cells: {
            name: (
              <NameCell icon={BoxIcon} href="#">
                {app.id}
              </NameCell>
            ),
            env: app.env,
            status: <StatusBadge tone={app.tone}>{app.status}</StatusBadge>,
            replicas: app.replicas,
          },
          sortValues: { name: app.id },
        }))}
        empty="No applications yet"
      />
    </div>
  )
}
