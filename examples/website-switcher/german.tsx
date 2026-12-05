"use client"

import * as React from "react"

import { WebsiteSwitcher } from "@/components/opngw/website-switcher"

const SITES = [
  {
    id: "stadtwerke",
    name: "Stadtwerke Nordheim – Kundenportal",
    domain: "portal.stadtwerke-nordheim.example",
    live: 38,
  },
  { id: "bad", name: "Freibad Nordheim", domain: "freibad.example", live: 4 },
  { id: "verein", domain: "tsv-nordheim.example", live: 0 },
]

/**
 * German labels, long site names and no favicons or "add" entry: the trigger truncates the name
 * and the list shows the live visitors per site.
 */
export default function WebsiteSwitcherGerman() {
  const [site, setSite] = React.useState(SITES[0].id)
  return (
    <WebsiteSwitcher
      sites={SITES}
      value={site}
      onValueChange={setSite}
      labels={{
        label: "Website",
        search: "Website suchen …",
        noResults: "Keine Website gefunden",
        add: "Website hinzufügen",
        live: "{count} aktuelle Besucher",
      }}
    />
  )
}
