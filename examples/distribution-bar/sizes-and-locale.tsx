import { DistributionBar } from "@/components/opngw/distribution-bar"

const SEGMENTS = [
  { key: "eu", label: "Europa", value: 41230 },
  { key: "na", label: "Nordamerika", value: 22810 },
  { key: "asia", label: "Asien", value: 9640 },
  { key: "other", label: "Sonstige", value: 2120 },
]

/**
 * The three sizes in German on the server: a compact `sm` bar without legend for a table cell,
 * `md` and `lg` with the legend; an empty bar says so.
 */
export default function DistributionBarSizesAndLocale() {
  return (
    <div className="grid w-full max-w-md gap-6">
      <DistributionBar
        label="Anfragen nach Region"
        segments={SEGMENTS}
        size="sm"
        legend={false}
        locale="de"
      />
      <DistributionBar
        label="Anfragen nach Region"
        segments={SEGMENTS}
        locale="de"
      />
      <DistributionBar
        label="Anfragen nach Region"
        segments={SEGMENTS}
        size="lg"
        locale="de"
      />
      <DistributionBar
        label="Anfragen nach Region"
        segments={[]}
        locale="de"
        labels={{ empty: "Keine Anfragen im Zeitraum" }}
      />
    </div>
  )
}
