"use client"

import * as React from "react"

import { HubCollections } from "@/components/opngw/hub-collections"

import { HUB_CATALOG } from "../security"

/** A search of the hub catalogue; "Install" takes a moment, then the card shows "Installed". */
export default function HubCollectionsDemo() {
  const [items, setItems] = React.useState(HUB_CATALOG)
  return (
    <HubCollections
      className="w-full"
      items={items}
      onInstall={async (name) => {
        await new Promise((r) => setTimeout(r, 700))
        setItems((list) =>
          list.map((i) => (i.name === name ? { ...i, installed: true } : i))
        )
      }}
    />
  )
}
