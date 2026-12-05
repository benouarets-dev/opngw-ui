"use client"

import * as React from "react"

import { StorefrontSearch } from "@/components/opngw/storefront-search"
import { CURRENCY, LOCALE, searchCatalog } from "@/examples/storefront"

/** The always-open panel of a search page, with a simulated loading state and no results. */
export default function PageSearch() {
  const [query, setQuery] = React.useState("jacket")
  return (
    <StorefrontSearch
      variant="page"
      className="w-full"
      query={query}
      onQueryChange={setQuery}
      results={searchCatalog(query)}
      loading={query === "loading"}
      onSubmit={() => undefined}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
