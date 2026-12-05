import { BoxIcon, DatabaseIcon, WorkflowIcon } from "lucide-react"

import { ResourceCard, ResourceGrid } from "@/components/opngw/resource-grid"
import { StatusDot } from "@/components/opngw/status-badge"

/** Linked cards with status, meta line and footer; the last card has no detail page. */
export default function ResourceGridDemo() {
  return (
    <div className="w-full text-sm">
      <ResourceGrid>
        <ResourceCard
          href="#"
          icon={BoxIcon}
          title="shop"
          status={<StatusDot tone="success" />}
          meta="shop.example.com"
          footer="Deployed 2 hours ago from main"
        />
        <ResourceCard
          href="#"
          icon={DatabaseIcon}
          title="orders"
          status={<StatusDot tone="success" />}
          meta="PostgreSQL 18 · 2.4 GB"
          footer="Backed up 40 minutes ago"
        />
        <ResourceCard
          icon={WorkflowIcon}
          title="nightly"
          status={<StatusDot tone="neutral" />}
          meta="Runs at 03:00 UTC"
          footer="Last run succeeded"
        />
      </ResourceGrid>
    </div>
  )
}
