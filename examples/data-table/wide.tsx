import { BoxIcon } from "lucide-react"

import { DataTable } from "@/components/opngw/data-table"
import { NameCell } from "@/components/opngw/name-cell"
import { StatusBadge } from "@/components/opngw/status-badge"

const apps = [
  ["shop", "production", "Live", "success", "eu-central", "3", "2 min ago"],
  [
    "admin",
    "production",
    "Building",
    "warning",
    "eu-central",
    "1",
    "5 min ago",
  ],
  ["docs", "preview", "Failed", "danger", "us-east", "0", "1 h ago"],
  ["api", "production", "Live", "success", "eu-west", "6", "3 h ago"],
] as const

/**
 * Many columns on a narrow screen: the table scrolls sideways inside its card while the first
 * column (the name) stays in view (`stickyFirstColumn`, on by default from three columns), so a
 * phone never gets a page that scrolls sideways.
 */
export default function DataTableWide() {
  return (
    <div className="w-full max-w-sm text-sm">
      <DataTable
        columns={[
          { id: "name", header: "Name" },
          { id: "env", header: "Environment" },
          { id: "status", header: "Status" },
          { id: "region", header: "Region" },
          { id: "replicas", header: "Replicas", align: "right" },
          { id: "deployed", header: "Deployed" },
        ]}
        rows={apps.map(([id, env, status, tone, region, replicas, at]) => ({
          id,
          cells: {
            name: (
              <NameCell icon={BoxIcon} href="#">
                {id}
              </NameCell>
            ),
            env,
            status: <StatusBadge tone={tone}>{status}</StatusBadge>,
            region,
            replicas,
            deployed: <span className="whitespace-nowrap">{at}</span>,
          },
        }))}
        empty="No applications yet"
      />
    </div>
  )
}
