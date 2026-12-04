import { BoxIcon, UserIcon } from "lucide-react"

import { NameCell } from "@/components/opngw/name-cell"
import { Badge } from "@/components/ui/badge"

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
        Ada Lovelace
      </NameCell>
    </div>
  )
}
