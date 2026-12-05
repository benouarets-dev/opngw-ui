import { GitBranchIcon } from "lucide-react"

import { NewButton } from "@/components/opngw/new-button"

/** A small outline button for a card header, and one with its own leading icon. */
export default function NewButtonVariants() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <NewButton href="#" variant="outline" size="sm">
        Add domain
      </NewButton>
      <NewButton
        href="#"
        variant="secondary"
        icon={<GitBranchIcon data-icon="inline-start" />}
      >
        Import repository
      </NewButton>
    </div>
  )
}
