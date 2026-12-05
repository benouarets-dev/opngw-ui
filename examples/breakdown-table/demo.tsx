"use client"

import * as React from "react"

import { BreakdownTable } from "@/components/opngw/breakdown-table"

import { mockFavicon, queryAnalytics } from "../analytics"

const { tabs } = queryAnalytics({
  range: "30d",
  filters: [],
  granularity: "day",
})

/** Referrers and UTM tags with favicons; a click selects a value, "Details" opens the full list. */
export default function BreakdownTableDemo() {
  const [selected, setSelected] = React.useState<string>()
  return (
    <div className="grid w-full max-w-xl gap-2">
      <BreakdownTable
        title="Sources"
        tabs={tabs.sources}
        favicon={mockFavicon}
        onSelect={(dimension, value) =>
          setSelected(`${dimension} = ${value || "(direct)"}`)
        }
      />
      <p className="text-sm text-muted-foreground">
        Selected: {selected ?? "nothing yet"}
      </p>
    </div>
  )
}
