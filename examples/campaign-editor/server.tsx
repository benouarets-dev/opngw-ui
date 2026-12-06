import { CampaignEditor } from "@/components/opngw/campaign-editor"
import { NEWSLETTER_ISSUE_TEMPLATE } from "@/components/opngw/email-templates"
import { newsletterLists } from "@/examples/newsletter"

/**
 * A sent campaign from a Server Component page: plain data only, so the editor is read-only and
 * shows the rendered email instead of the builder; no actions are needed.
 */
export default function CampaignEditorServer() {
  return (
    <CampaignEditor
      className="w-full"
      campaign={{
        id: "c-42",
        name: "Notes #42: faster builds",
        subject: "Northwind Notes #42: faster builds, new regions",
        fromName: "Northwind",
        fromEmail: "news@northwind.example",
        listId: "product",
        status: "sent",
        sentAt: "2026-11-20T09:00:00Z",
        content: NEWSLETTER_ISSUE_TEMPLATE.document,
      }}
      lists={newsletterLists}
      recipients={4790}
    />
  )
}
