import { AreaNav } from "@/components/opngw/area-nav"
import { MockLink } from "@/blocks/mock"
import { docsAreas, docsCurrent } from "@/examples/docs"

/** The areas of a docs site; Guides is marked because the current page is below it. */
export default function AreaNavDemo() {
  return <AreaNav areas={docsAreas} current={docsCurrent} linkAs={MockLink} />
}
