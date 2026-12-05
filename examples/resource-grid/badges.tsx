import { BoxIcon, HardDriveIcon } from "lucide-react"

import { ResourceCard, ResourceGrid } from "@/components/opngw/resource-grid"
import { StatusDot } from "@/components/opngw/status-badge"
import { Badge } from "@/components/ui/badge"

/** Cards with badges as children and a very long name that truncates. */
export default function ResourceGridBadges() {
  return (
    <div className="w-full text-sm">
      <ResourceGrid>
        <ResourceCard
          href="#"
          icon={BoxIcon}
          title="customer-portal-staging-preview-environment"
          status={<StatusDot tone="warning" />}
          meta="Building · started 1 minute ago"
        >
          <div className="flex flex-wrap gap-1">
            <Badge variant="secondary">preview</Badge>
            <Badge variant="outline">node 22</Badge>
          </div>
        </ResourceCard>
        <ResourceCard
          href="#"
          icon={HardDriveIcon}
          title="assets"
          meta="S3 bucket · 18,204 objects"
          footer="Public read"
        />
      </ResourceGrid>
    </div>
  )
}
