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

/** Facets in a sidebar (a drawer below lg), active chips, sort, grid/list and numbered pages. */
export default function CollectionPageDemo() {
  const [query, setQuery] = React.useState(EMPTY_COLLECTION_QUERY)
  const { items, total, counts } = applyCollectionQuery(
    STORE_PRODUCTS,
    FACETS,
    query,
    facetValues,
    { pageSize: 6, sorters: SORTERS }
  )
  return (
    <CollectionPage
      className="w-full"
      title="All products"
      description="Everyday clothing and goods, made to last."
      products={items}
      total={total}
      counts={counts}
      facets={FACETS}
      query={query}
      onQueryChange={setQuery}
      pageSize={6}
      onAddToCart={() => undefined}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
