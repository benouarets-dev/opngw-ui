import { BurndownChart } from "@/components/opngw/burndown-chart"

/**
 * A finished sprint in hours: scope dropped on day four when a story moved out, the work
 * reached zero a day early, so there is no "today" marker.
 */
export default function BurndownChartCompleted() {
  return (
    <BurndownChart
      title="Burndown"
      description="OPS Sprint 7 · hours"
      unit="hours"
      data={[
        { day: "Nov 18", remaining: 64, scope: 64 },
        { day: "Nov 19", remaining: 58, scope: 64 },
        { day: "Nov 20", remaining: 51, scope: 64 },
        { day: "Nov 21", remaining: 40, scope: 56 },
        { day: "Nov 22", remaining: 33, scope: 56 },
        { day: "Nov 25", remaining: 24, scope: 56 },
        { day: "Nov 26", remaining: 15, scope: 56 },
        { day: "Nov 27", remaining: 6, scope: 56 },
        { day: "Nov 28", remaining: 0, scope: 56 },
        { day: "Nov 29", remaining: 0, scope: 56 },
      ]}
      className="w-full"
    />
  )
}
