"use client"

import { CampaignList } from "@/components/opngw/campaign-list"
import { campaigns } from "@/examples/newsletter"

/**
 * Drafts, scheduled, sending and sent campaigns with their audience, recipients and open and
 * click rates; the list filters and pages the given campaigns itself.
 */
export default function CampaignListDemo() {
  return (
    <CampaignList
      className="w-full"
      campaigns={campaigns}
      pageSize={4}
      campaignHref="#campaign-{id}"
      newHref="#new-campaign"
    />
  )
}
