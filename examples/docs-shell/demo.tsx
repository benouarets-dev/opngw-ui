import { DocsShell } from "@/components/opngw/docs-shell"
import { DocsSearch } from "@/components/opngw/docs-search"
import { MockLink } from "@/blocks/mock"
import {
  docsAreas,
  docsCurrent,
  docsSearchIndex,
  docsSections,
} from "@/examples/docs"

/** The frame with header, area tabs, search and sidebar around a placeholder page. */
export default function DocsShellDemo() {
  return (
    <DocsShell
      brand="Acme docs"
      areas={docsAreas}
      sections={docsSections}
      current={docsCurrent}
      search={<DocsSearch index={docsSearchIndex} />}
      linkAs={MockLink}
      className="min-h-0 w-full"
    >
      <h1 className="text-3xl font-semibold tracking-tight">With Docker</h1>
      <p className="mt-3 text-muted-foreground">
        The page goes here; see the Docs: article block for a whole one.
      </p>
    </DocsShell>
  )
}
