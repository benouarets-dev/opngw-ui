"use client"

import * as React from "react"

import { StorefrontSearch } from "@/components/opngw/storefront-search"
import { CURRENCY, LOCALE, searchCatalog } from "@/examples/storefront"

/** A search icon that opens a full-width overlay with suggestions beside the products. */
export default function OverlaySearch() {
  const [query, setQuery] = React.useState("")
  return (
    <StorefrontSearch
      variant="overlay"
      query={query}
      onQueryChange={setQuery}
      results={searchCatalog(query)}
      popular={["linen", "jacket", "mug"]}
      onSubmit={() => undefined}
      onNavigate={() => undefined}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
