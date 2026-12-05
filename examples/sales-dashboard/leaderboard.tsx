import {
  LeaderboardWidget,
  WonLostWidget,
} from "@/components/opngw/sales-dashboard"
import { ACTIVITIES, DEALS, PIPELINES, TODAY, USERS } from "@/examples/crm"

/** The leaderboard fixed to activities, and won / lost revenue as lines over 12 months. */
export default function SalesDashboardLeaderboard() {
  return (
    <div className="grid w-full gap-4 lg:grid-cols-2">
      <LeaderboardWidget
        deals={DEALS}
        pipelines={PIPELINES}
        activities={ACTIVITIES}
        users={USERS.slice(0, 7)}
        from="2026-10-01"
        metric="activities"
        limit={5}
      />
      <WonLostWidget
        deals={DEALS}
        pipelines={PIPELINES}
        now={TODAY}
        months={12}
        measure="amount"
        kind="line"
      />
    </div>
  )
}
