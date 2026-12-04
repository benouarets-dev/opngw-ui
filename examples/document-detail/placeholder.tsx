import { DocumentPreview } from "@/components/opngw/document-detail"

/** While the pipeline runs there is no preview yet. */
export default function DocumentDetailPlaceholder() {
  return (
    <DocumentPreview
      className="w-full max-w-md"
      preview={{ kind: "none", label: "Preview in progress…" }}
    />
  )
}
