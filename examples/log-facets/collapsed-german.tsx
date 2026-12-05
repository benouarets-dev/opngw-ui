"use client"

import { FacetSection } from "@/components/opngw/log-facets"

const option = (value: string, count: number, checked = false) => ({
  value,
  label: value,
  count: count.toLocaleString("de-DE"),
  href: "#",
  checked,
})

/**
 * German facets: a folded section, one with a filter set (it opens and shows a dot), and a
 * long list with its search above; "Keine Werte" when a search matches nothing.
 */
export default function LogFacetsCollapsedGerman() {
  return (
    <div className="w-64 overflow-hidden rounded-xl border">
      <FacetSection
        title="Methode"
        defaultOpen={false}
        options={["GET", "POST", "DELETE"].map((m, i) =>
          option(m, [18240, 2311, 87][i])
        )}
      />
      <FacetSection
        title="Region"
        defaultOpen={false}
        options={[option("eu-central", 14820, true), option("us-east", 5818)]}
      />
      <FacetSection
        title="Host"
        searchAbove={3}
        searchLabel="Suchen"
        emptyLabel="Keine Werte"
        options={[
          "larkspur.example",
          "api.larkspur.example",
          "shop.larkspur.example",
          "status.larkspur.example",
        ].map((h, i) => option(h, 9000 - i * 2100))}
      />
    </div>
  )
}
