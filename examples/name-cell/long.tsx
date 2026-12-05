import { GlobeIcon } from "lucide-react"

import { NameCell } from "@/components/opngw/name-cell"
import { Badge } from "@/components/ui/badge"

/** A long name and description in a narrow column: both truncate, the badge stays visible. */
export default function NameCellLong() {
  return (
    <div className="w-56 text-sm">
      <NameCell
        icon={GlobeIcon}
        href="#"
        extra={<Badge variant="outline">primary</Badge>}
        description="Points to shop-production-eu-central-1"
      >
        checkout.very-long-subdomain.example.com
      </NameCell>
    </div>
  )
}
