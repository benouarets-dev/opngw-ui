import { AnalyticsOverview } from "@/components/opngw/analytics-overview"

import { LIVE_NOW, queryAnalytics } from "../analytics"

const { metrics } = queryAnalytics({
  range: "7d",
  filters: [],
  granularity: "day",
})

/**
 * Seven days in German on the server: numbers, durations and changes follow `locale`, and the
 * live count shows its connecting state while the stream reconnects.
 */
export default function AnalyticsOverviewGerman() {
  return (
    <AnalyticsOverview
      className="w-full"
      metrics={metrics}
      live={LIVE_NOW}
      liveState="connecting"
      previousLabel="vorherige 7 Tage"
      locale="de"
      labels={{
        visitors: "Besucher",
        visits: "Besuche",
        pageviews: "Seitenaufrufe",
        bounceRate: "Absprungrate",
        visitDuration: "Besuchsdauer",
        liveNow: "Gerade aktiv",
        vsPrevious: "ggü. {period}",
        points: "{value} Pp.",
        summary: "Kennzahlen",
      }}
    />
  )
}
