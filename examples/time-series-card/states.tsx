import { TimeSeriesCard } from "@/registry/opngw/time-series-card"

/** While the rows load (a skeleton), and when the query failed (an alert with the message). */
export default function TimeSeriesCardStates() {
  return (
    <div className="grid w-full gap-4 md:grid-cols-2">
      <TimeSeriesCard
        title="Requests"
        description="Last 24 hours"
        data={[]}
        series={[{ key: "requests", label: "Requests" }]}
        loading
      />
      <TimeSeriesCard
        title="Requests"
        description="Last 24 hours"
        data={[]}
        series={[{ key: "requests", label: "Requests" }]}
        error="The metrics service did not answer. Try again in a minute."
      />
    </div>
  )
}
