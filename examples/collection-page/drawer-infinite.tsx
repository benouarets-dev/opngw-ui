"use client"

import * as React from "react"

import {
  applyCollectionQuery,
  CollectionPage,
  EMPTY_COLLECTION_QUERY,
} from "@/components/opngw/collection-page"
import {
  CURRENCY,
  FACETS,
  LOCALE,
  SORTERS,
  STORE_PRODUCTS,
  facetValues,
} from "@/examples/storefront"

/** Facets always in a drawer, minimal cards in four columns, infinite scrolling (4 per page). */
export default function DrawerInfinite() {
  const [query, setQuery] = React.useState({
    ...EMPTY_COLLECTION_QUERY,
    sort: "best-selling",
  })
  const { items, total, counts } = applyCollectionQuery(
    STORE_PRODUCTS,
    FACETS,
    query,
    facetValues,
    { pageSize: 4, cumulative: true, sorters: SORTERS }
  )
  return (
    <CollectionPage
      className="w-full"
      title="Bestsellers"
      layout="drawer"
      pagination="infinite"
      cardVariant="minimal"
      columns={4}
      products={items}
      total={total}
      counts={counts}
      facets={FACETS}
      query={query}
      onQueryChange={setQuery}
      pageSize={4}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
