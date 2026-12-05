"use client"

import * as React from "react"

import { HubCollections } from "@/components/opngw/hub-collections"

import { HUB_CATALOG } from "../security"

/**
 * German labels and kinds with six results per page; "Installieren" takes a moment and marks the
 * card as installed.
 */
export default function HubCollectionsGerman() {
  const [items, setItems] = React.useState(HUB_CATALOG)
  return (
    <HubCollections
      className="w-full"
      items={items}
      pageSize={6}
      locale="de"
      onInstall={async (name) => {
        await new Promise((r) => setTimeout(r, 600))
        setItems((list) =>
          list.map((i) => (i.name === name ? { ...i, installed: true } : i))
        )
      }}
      labels={{
        search: "Hub durchsuchen",
        allKinds: "Alle Arten",
        kind: "Art",
        kinds: {
          scenario: "Szenario",
          parser: "Parser",
          collection: "Sammlung",
          postoverflow: "Postoverflow",
        },
        install: "Installieren",
        installOne: "{name} installieren",
        installing: "Wird installiert …",
        installed: "Installiert",
        downloads: "{count} Downloads",
        results: "{count} Ergebnisse",
        empty: "Nichts im Hub passt dazu",
        more: "Mehr anzeigen",
      }}
    />
  )
}
