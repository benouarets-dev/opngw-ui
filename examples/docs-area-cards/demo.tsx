import { DocsAreaCards } from "@/components/opngw/docs-area-cards"
import { MockLink } from "@/blocks/mock"
import { docsAreaCards } from "@/examples/docs"

/** The areas of a docs landing page with quick links. */
export default function DocsAreaCardsDemo() {
  return (
    <DocsAreaCards
      areas={docsAreaCards}
      linkAs={MockLink}
      className="w-full max-w-4xl"
    />
  )
}
