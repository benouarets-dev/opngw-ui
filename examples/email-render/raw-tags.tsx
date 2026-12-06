import { mergeTagsOf, renderEmailText } from "@/components/opngw/email-render"
import { NEWSLETTER_ISSUE_TEMPLATE } from "@/components/opngw/email-templates"

/**
 * Without `values` the merge tags stay in the output, for a sending service that replaces them
 * per recipient; `mergeTagsOf()` lists the tags a document uses.
 */
export default function EmailRenderRawTags() {
  const doc = NEWSLETTER_ISSUE_TEMPLATE.document
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="text-sm">
        Merge tags used:{" "}
        {mergeTagsOf(doc).map((t) => (
          <code key={t} className="mr-1 rounded bg-muted px-1 py-0.5 text-xs">
            {`{{${t}}}`}
          </code>
        ))}
      </p>
      <pre className="overflow-auto rounded-lg border p-3 font-mono text-xs whitespace-pre-wrap">
        {renderEmailText(doc)}
      </pre>
    </div>
  )
}
