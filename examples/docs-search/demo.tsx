import { DocsSearch } from "@/components/opngw/docs-search"
import { docsSearchIndex } from "@/examples/docs"

/**
 * The search button; click it or press ⌘K, Ctrl+K or / and type "docker" or "logs". Without a
 * query, two suggestions show.
 */
export default function DocsSearchDemo() {
  return (
    <DocsSearch
      index={docsSearchIndex}
      suggestions={docsSearchIndex.slice(0, 2)}
    />
  )
}
