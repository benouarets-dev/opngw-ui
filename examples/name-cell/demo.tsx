import { BoxIcon, UserIcon } from "lucide-react"

import { NameCell } from "@/components/opngw/name-cell"
import { Badge } from "@/components/ui/badge"

/** A linked name with a badge, and a person with a second line. */
export default function NameCellDemo() {
  return (
    <div className="flex flex-col gap-4 text-sm">
      <NameCell
        icon={BoxIcon}
        href="#"
        extra={<Badge variant="secondary">preview</Badge>}
      >
        shop
      </NameCell>
      <NameCell icon={UserIcon} description="ada@example.com">
        Ada Lorenz
      </NameCell>
    </div>
  )
}
