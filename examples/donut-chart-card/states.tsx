import { DonutChartCard } from "@/components/opngw/donut-chart-card"

/**
 * German labels for the three states without a chart: while the data loads, after it failed to
 * load, and a period without any data.
 */
export default function DonutChartCardStates() {
  const labels = { loading: "Diagramm wird geladen", empty: "Keine Daten" }
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
      <DonutChartCard title="Statuscodes" data={[]} loading labels={labels} />
      <DonutChartCard
        title="Statuscodes"
        data={[]}
        error="Die Zugriffe konnten nicht geladen werden."
        labels={labels}
      />
      <DonutChartCard
        title="Statuscodes"
        description="Heute"
        data={[]}
        labels={labels}
      />
    </div>
  )
}
