import { FunnelChart } from "@/components/opngw/funnel-chart"

/** A sign-up funnel in German, rendered on the server: numbers and shares follow `locale`. */
export default function FunnelChartGerman() {
  return (
    <FunnelChart
      className="w-full max-w-lg"
      locale="de"
      labels={{
        fromPrevious: "{share} vom vorigen Schritt",
        ofFirst: "{share} vom Start",
      }}
      steps={[
        { key: "visit", label: "Preisseite besucht", value: 18420 },
        { key: "start", label: "Registrierung begonnen", value: 4210 },
        { key: "verify", label: "E-Mail bestätigt", value: 3380 },
        { key: "project", label: "Erstes Projekt", value: 1915 },
        { key: "paid", label: "Bezahlt", value: 412 },
      ]}
    />
  )
}
