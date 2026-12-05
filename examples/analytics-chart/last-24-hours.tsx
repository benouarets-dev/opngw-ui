import { AnalyticsChart } from "@/components/opngw/analytics-chart"

import { queryAnalytics } from "../analytics"

/** The last 24 hours as areas per hour in German, visitors only, opened on the table view. */
export default function AnalyticsChartLast24Hours() {
  const data = queryAnalytics({
    range: "24h",
    filters: [],
    granularity: "hour",
  })
  return (
    <AnalyticsChart
      className="w-full"
      data={data.chart}
      granularity="hour"
      granularities={["hour"]}
      defaultKind="area"
      defaultSeries={["visitors"]}
      defaultView="table"
      locale="de"
      timeZone="Europe/Berlin"
      labels={{
        visitors: "Besucher",
        pageviews: "Seitenaufrufe",
        hour: "Stündlich",
        bar: "Balken",
        area: "Fläche",
        viewTable: "Als Tabelle",
        viewChart: "Als Diagramm",
        date: "Zeit",
        summary:
          "{visitors} Besucher und {pageviews} Seitenaufrufe in {count} Intervallen; am meisten {peakAt} mit {peak} Besuchern",
      }}
    />
  )
}
