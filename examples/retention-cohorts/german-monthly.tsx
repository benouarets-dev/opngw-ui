import { RetentionCohorts } from "@/components/opngw/retention-cohorts"

import { retentionCohorts } from "../analytics"

/**
 * Monthly cohorts in German on the server, opened on counts instead of shares; dates follow
 * `locale` and `timeZone`.
 */
export default function RetentionCohortsGermanMonthly() {
  return (
    <RetentionCohorts
      className="w-full"
      cohorts={retentionCohorts("month", [])}
      period="month"
      periods={5}
      defaultMode="count"
      locale="de"
      timeZone="Europe/Berlin"
      labels={{
        title: "Wiederkehr",
        cohort: "Kohorte",
        visitors: "Besucher",
        week: "Wöchentlich",
        month: "Monatlich",
        weekN: "W{n}",
        monthN: "M{n}",
        average: "Durchschnitt",
        percent: "%",
        count: "#",
        period: "Kohortenzeitraum",
        show: "Anzeigen",
        cell: "{retained} von {size} kamen wieder ({share})",
        empty: "Noch nicht genug Daten für Kohorten",
      }}
    />
  )
}
