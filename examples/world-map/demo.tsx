"use client"

import * as React from "react"

import { WorldMap } from "@/components/opngw/world-map"

import { queryAnalytics } from "../analytics"

const { countries } = queryAnalytics({
  range: "30d",
  filters: [],
  granularity: "day",
})

/** Visitors of 30 days by country; click a country to select it. */
export default function WorldMapDemo() {
  const [selected, setSelected] = React.useState<string[]>([])
  return (
    <WorldMap
      className="w-full max-w-3xl"
      data={countries}
      selected={selected}
      onSelect={(c) =>
        setSelected((s) => (s.includes(c) ? s.filter((x) => x !== c) : [c]))
      }
    />
  )
}
