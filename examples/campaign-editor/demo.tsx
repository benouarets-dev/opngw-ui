"use client"

import { CampaignEditor } from "@/components/opngw/campaign-editor"
import {
  EMAIL_TEMPLATES,
  NEWSLETTER_ISSUE_TEMPLATE,
} from "@/components/opngw/email-templates"
import { newsletterLists, newsletterSegments } from "@/examples/newsletter"
import {
  saveCampaign,
  scheduleCampaign,
  sendCampaign,
  sendTestEmail,
} from "@/examples/newsletter-actions-campaign"

/**
 * A draft: subject, preheader, sender, list and segment (the recipient count follows them), the
 * email in the builder, a test send (an address at example.org fails), a schedule in a time
 * zone, or "send now" behind a confirmation with the recipient count.
 */
export default function CampaignEditorDemo() {
  return (
    <CampaignEditor
      className="w-full"
      campaign={{
        id: "c-43",
        name: "Notes #43: year in review",
        subject: "Northwind Notes #43: our year in review",
        preheader: "Twelve months, three regions and one very fast cache.",
        fromName: "Northwind",
        fromEmail: "news@northwind.example",
        listId: "product",
        status: "draft",
        content: NEWSLETTER_ISSUE_TEMPLATE.document,
      }}
      lists={newsletterLists}
      segments={newsletterSegments}
      templates={EMAIL_TEMPLATES}
      timeZone="Europe/Berlin"
      saveAction={saveCampaign}
      testAction={sendTestEmail}
      scheduleAction={scheduleCampaign}
      sendAction={sendCampaign}
    />
  )
}
