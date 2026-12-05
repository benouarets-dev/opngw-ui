import { DocsSearch } from "@/components/opngw/docs-search"
import { docsSearchIndex } from "@/examples/docs"

/**
 * German labels and at most three results; without `suggestions` the dialog is empty until
 * you type. Try "logs" or a word that matches nothing.
 */
export default function DocsSearchGerman() {
  return (
    <DocsSearch
      index={docsSearchIndex}
      limit={3}
      labels={{
        button: "Doku durchsuchen…",
        label: "Dokumentation durchsuchen",
        description: "Sucht in Seitentiteln, Überschriften und Beschreibungen.",
        placeholder: "Doku durchsuchen…",
        empty: "Keine Treffer.",
        results: "Treffer",
      }}
    />
  )
}
