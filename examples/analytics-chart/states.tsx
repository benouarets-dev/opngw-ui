import { AnalyticsChart } from "@/components/opngw/analytics-chart"

/** While the buckets load, and a time range without any visits. */
export default function AnalyticsChartStates() {
  return (
    <div className="grid w-full gap-8">
      <AnalyticsChart data={[]} loading />
      <AnalyticsChart data={[]} />
    </div>
  )
}
