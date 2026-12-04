import { BoxIcon } from "lucide-react"

import { EmptyState } from "@/components/opngw/empty-state"
import { Button } from "@/components/ui/button"

export default function EmptyStateDemo() {
  return (
    <EmptyState
      className="w-full"
      icon={BoxIcon}
      title="No applications yet"
      description="Connect a repository or deploy an image to create your first application."
    >
      <Button>New application</Button>
    </EmptyState>
  )
}
