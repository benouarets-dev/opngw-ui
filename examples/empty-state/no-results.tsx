import { SearchXIcon } from "lucide-react"

import { EmptyState } from "@/components/opngw/empty-state"

/** No match for a search or filter: no action, another icon. */
export default function EmptyStateNoResults() {
  return (
    <EmptyState className="w-full" icon={SearchXIcon} title="Nothing found." />
  )
}
