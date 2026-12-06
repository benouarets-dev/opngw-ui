import { CampaignStats } from "@/components/opngw/campaign-stats"
import { campaignStats } from "@/examples/newsletter"

/**
 * Campaign #42 two days after sending: the seven figures with their rates, opens and clicks over
 * time (one axis, legend, table view) and the top links. Rendered on the server.
 */
export default function CampaignStatsDemo() {
  return (
    <CampaignStats
      className="w-full"
      totals={campaignStats.totals}
      series={campaignStats.series}
      links={campaignStats.links}
    />
  )
}
