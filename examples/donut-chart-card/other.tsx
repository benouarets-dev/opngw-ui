import { DonutChartCard } from "@/registry/opngw/donut-chart-card"

/** Seven browsers: past five slices the fifth and the rest fold into "Sonstige"; German numbers. */
export default function DonutChartCardOther() {
  return (
    <DonutChartCard
      className="w-full max-w-xl"
      title="Browser"
      description="Besuche der letzten 30 Tage"
      locale="de"
      labels={{ total: "Besuche", other: "Sonstige" }}
      data={[
        { key: "chrome", label: "Chrome", value: 48210 },
        { key: "safari", label: "Safari", value: 21980 },
        { key: "firefox", label: "Firefox", value: 9120 },
        { key: "edge", label: "Edge", value: 6340 },
        { key: "samsung", label: "Samsung Internet", value: 1810 },
        { key: "opera", label: "Opera", value: 920 },
        { key: "other", label: "Andere", value: 410 },
      ]}
    />
  )
}
