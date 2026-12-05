import { ScatterChartCard } from "@/components/opngw/scatter-chart-card"

import { scatter } from "../dashboards"

const labels = {
  series: "Anwendung",
  name: "Route",
  empty: "Keine Daten",
  viewTable: "Als Tabelle",
  viewChart: "Als Diagramm",
  loading: "Diagramm wird geladen",
  legend: "Legende",
  summary: "{title}: {count} Punkte, {y} gegen {x}",
}

/**
 * German labels and numbers: the points opened as a table (the accessible alternative), a card
 * while its data loads and one whose data failed to load.
 */
export default function ScatterChartCardStates() {
  return (
    <div className="grid w-full max-w-3xl gap-4">
      <ScatterChartCard
        title="Größe und Dauer"
        description="Ein Punkt pro Route"
        xLabel="Antwortgröße (kB)"
        yLabel="Dauer (ms)"
        locale="de"
        defaultView="table"
        series={scatter}
        labels={labels}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <ScatterChartCard
          title="Größe und Dauer"
          xLabel="Antwortgröße (kB)"
          yLabel="Dauer (ms)"
          series={[]}
          loading
          labels={labels}
        />
        <ScatterChartCard
          title="Größe und Dauer"
          xLabel="Antwortgröße (kB)"
          yLabel="Dauer (ms)"
          series={[]}
          error="Die Messwerte konnten nicht geladen werden."
          labels={labels}
        />
      </div>
    </div>
  )
}
