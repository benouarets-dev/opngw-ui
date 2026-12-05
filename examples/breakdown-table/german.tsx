import { BreakdownTable } from "@/components/opngw/breakdown-table"

import { queryAnalytics } from "../analytics"

const { tabs } = queryAnalytics({
  range: "30d",
  filters: [],
  granularity: "day",
})

const NAMES: Record<string, string> = {
  page: "Seite",
  entry: "Einstieg",
  exit: "Ausstieg",
}

const LABELS = {
  visitors: "Besucher",
  share: "Anteil",
  details: "Details",
  detailsDescription:
    "{count} Werte. Einen wählen, um das Dashboard zu filtern.",
  search: "Suchen",
  noResults: "Keine passenden Werte",
  empty: "Keine Daten",
  previous: "Vorherige Seite",
  next: "Nächste Seite",
  range: "{from}–{to} von {total}",
  filter: "Nach {value} filtern",
  direct: "Direkt / keine",
}

/**
 * Pages in German on the server, five rows with an active filter marked, next to a table of a
 * range without data (the empty state).
 */
export default function BreakdownTableGerman() {
  return (
    <div className="grid w-full gap-4 md:grid-cols-2">
      <BreakdownTable
        title="Seiten"
        tabs={tabs.pages.map((t) => ({
          ...t,
          label: NAMES[t.dimension] ?? t.label,
        }))}
        active={[{ dimension: "page", value: tabs.pages[0].rows[1].value }]}
        limit={5}
        locale="de"
        labels={LABELS}
      />
      <BreakdownTable
        title="Kampagnen"
        tabs={[{ dimension: "utm_campaign", label: "Kampagne", rows: [] }]}
        locale="de"
        labels={LABELS}
      />
    </div>
  )
}
