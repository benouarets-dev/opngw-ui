import { DocsSidebar } from "@/components/opngw/docs-sidebar"
import { MockLink } from "@/blocks/mock"
import { docsCurrent, docsSections } from "@/examples/docs"

/**
 * Sections with the current page marked, a nested group that is open because it holds the
 * current page, badges, and a folded section.
 */
export default function DocsSidebarDemo() {
  return (
    <DocsSidebar
      sections={docsSections}
      current={docsCurrent}
      linkAs={MockLink}
      className="w-64"
    />
  )
}
