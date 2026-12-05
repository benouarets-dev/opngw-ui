import { GoalsAndEvents } from "@/components/opngw/goals-and-events"

import { queryAnalytics } from "../analytics"

const data = queryAnalytics({ range: "7d", filters: [], granularity: "day" })

const NAMES: Record<string, string> = {
  signup: "Registrierung",
  trial: "Testphase gestartet",
  pricing: "Preisseite besucht",
  download: "CLI heruntergeladen",
}

/**
 * German goal names and labels on the server, opened on the sign-up goal so its event
 * properties show; rates and changes follow `locale`.
 */
export default function GoalsAndEventsGerman() {
  return (
    <GoalsAndEvents
      className="w-full"
      goals={data.goals.map((g) => ({ ...g, label: NAMES[g.key] ?? g.label }))}
      totalVisitors={data.totalVisitors}
      properties={data.properties}
      defaultSelected="signup"
      locale="de"
      labels={{
        goals: "Ziele",
        goal: "Ziel",
        uniques: "Eindeutig",
        total: "Gesamt",
        conversion: "Konversion",
        change: "Änderung",
        page: "Seite",
        event: "Ereignis",
        properties: "Eigenschaften",
        noProperties: "Dieses Ziel hat keine Ereigniseigenschaften.",
        propertiesOf: "Eigenschaften von {goal}",
        empty: "Noch keine Ziele",
        filter: "Filtern",
        select: "Eigenschaften von {goal} zeigen",
        pp: "{value} Pp.",
      }}
    />
  )
}
