import { renderEmail, sampleValues } from "@/components/opngw/email-render"
import { DOUBLE_OPT_IN_TEMPLATE } from "@/components/opngw/email-templates"

/**
 * On the server: `renderEmail()` turns the double opt-in template into its HTML part (table
 * layout, inline styles, Outlook conditional comments, hidden preheader, bulletproof button)
 * and its plain-text part. Here the merge tags get sample values; leave out `values` to keep
 * `{{confirm_url}}` for the sending service.
 */
export default function EmailRenderDemo() {
  const { html, text } = renderEmail(DOUBLE_OPT_IN_TEMPLATE.document, {
    title: DOUBLE_OPT_IN_TEMPLATE.subject,
    values: sampleValues(),
  })
  return (
    <div className="@container grid w-full gap-4">
      <iframe
        title="Rendered email"
        sandbox=""
        srcDoc={html}
        className="h-[32rem] w-full rounded-lg border bg-white"
      />
      <details className="rounded-lg border">
        <summary className="cursor-pointer px-3 py-2 text-sm font-medium">
          HTML ({html.length.toLocaleString("en-US")} characters)
        </summary>
        <pre className="max-h-96 overflow-auto border-t p-3 font-mono text-xs whitespace-pre-wrap">
          {html}
        </pre>
      </details>
      <details className="rounded-lg border" open>
        <summary className="cursor-pointer px-3 py-2 text-sm font-medium">
          Plain text
        </summary>
        <pre className="overflow-auto border-t p-3 font-mono text-xs whitespace-pre-wrap">
          {text}
        </pre>
      </details>
    </div>
  )
}
