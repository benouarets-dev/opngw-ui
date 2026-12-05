import { ChartPalettePicker } from "@/components/opngw/chart-palette"
import { DonutChartCard } from "@/components/opngw/donut-chart-card"

/**
 * The picker as a chart card's action with a German label: the five series colours of the donut
 * follow the chosen palette in their fixed order.
 */
export default function ChartPaletteInAChart() {
  return (
    <DonutChartCard
      className="w-full max-w-xl"
      title="Anfragen nach Region"
      description="Letzte 7 Tage"
      locale="de"
      action={<ChartPalettePicker label="Diagrammfarben" />}
      labels={{ total: "Anfragen", other: "Sonstige" }}
      data={[
        { key: "fra", label: "Frankfurt", value: 41200 },
        { key: "ams", label: "Amsterdam", value: 23800 },
        { key: "hel", label: "Helsinki", value: 12100 },
        { key: "par", label: "Paris", value: 8400 },
        { key: "mad", label: "Madrid", value: 3900 },
      ]}
    />
  )
}
