import { CampaignStats } from "@/components/opngw/campaign-stats"
import { campaigns } from "@/examples/newsletter"

/**
 * A campaign still sending shows the figures so far as bars and no links yet; a draft without
 * `totals` shows the empty state. No figure is ever filled in by the component.
 */
export default function CampaignStatsEmptyOrSending() {
  const sending = campaigns.find((c) => c.status === "sending")
  return (
    <div className="flex w-full flex-col gap-6">
      <CampaignStats
        totals={sending?.totals}
        kind="bar"
        series={[
          { at: "09:45", opens: 0, clicks: 0 },
          { at: "10:00", opens: 96, clicks: 14 },
          { at: "10:15", opens: 115, clicks: 26 },
        ]}
      />
      <CampaignStats />
    </div>
  )
}
