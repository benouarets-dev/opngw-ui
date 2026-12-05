"use client"

import * as React from "react"

import { StorefrontSearch } from "@/components/opngw/storefront-search"
import { CURRENCY, LOCALE, searchCatalog } from "@/examples/storefront"

/** An inline field with instant results; try "lin" or "jacket", arrow keys and Enter. */
export default function StorefrontSearchDemo() {
  const [query, setQuery] = React.useState("")
  const [recent, setRecent] = React.useState(["rain jacket", "beanie"])
  const [last, setLast] = React.useState("")
  return (
    <div className="flex w-full max-w-md flex-col gap-2 pb-80">
      <StorefrontSearch
        query={query}
        onQueryChange={setQuery}
        results={searchCatalog(query)}
        recent={recent}
        onClearRecent={() => setRecent([])}
        popular={["linen", "gift card", "notebook"]}
        onSubmit={(q) => {
          setLast(`Search: ${q}`)
          setRecent((r) => [q, ...r.filter((x) => x !== q)].slice(0, 4))
        }}
        onNavigate={(href) => setLast(`Open ${href}`)}
        locale={LOCALE}
        currency={CURRENCY}
      />
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {last}
      </p>
    </div>
  )
}
