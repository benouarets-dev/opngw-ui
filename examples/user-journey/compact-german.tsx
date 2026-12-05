import { UserJourney } from "@/components/opngw/user-journey"

import { journeyPaths, queryAnalytics } from "../analytics"

const paths = journeyPaths(
  queryAnalytics({ range: "7d", filters: [], granularity: "day" }).visits
)

/**
 * A compact journey in German on the server: three steps with three pages each (the rest folds
 * into "Andere") at a lower height.
 */
export default function UserJourneyCompactGerman() {
  return (
    <UserJourney
      className="w-full"
      paths={paths}
      steps={3}
      nodesPerStep={3}
      height={260}
      locale="de"
      labels={{
        entry: "Einstiegsseite",
        allEntries: "Alle Einstiegsseiten",
        other: "Andere",
        step: "Schritt {n}",
        node: "{page}: {visits} Besuche, {exits} verließen die Seite hier",
        link: "{from} → {to}: {visits} Besuche",
        summary:
          "Wege von {visits} Besuchen über {steps} Schritte; am häufigsten: {top}",
        empty: "Keine Wege für diese Auswahl",
      }}
    />
  )
}
