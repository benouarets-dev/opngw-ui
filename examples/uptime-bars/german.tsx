import { UptimeBars } from "@/components/opngw/uptime-bars"

import { uptimeDays } from "../dashboards"

const DE = {
  status: {
    up: "In Betrieb",
    degraded: "Eingeschränkt",
    down: "Ausfall",
    none: "Keine Daten",
  },
  ago: "vor {n} Tagen",
  today: "Heute",
  uptime: "Verfügbarkeit",
  list: "{label}, Status pro Tag",
  legend: "Legende",
}

/**
 * A status page in German on the server: dates and percentages follow `locale`, and a legend
 * names the states with an icon each.
 */
export default function UptimeBarsGerman() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <UptimeBars label="API" days={uptimeDays} locale="de" labels={DE} />
      <UptimeBars
        label="Dashboard"
        days={uptimeDays.slice(-30)}
        locale="de"
        legend
        labels={DE}
      />
    </div>
  )
}
