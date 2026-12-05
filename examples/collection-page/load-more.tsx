"use client"

import * as React from "react"

import {
  applyCollectionQuery,
  CollectionPage,
  EMPTY_COLLECTION_QUERY,
  type CollectionQuery,
} from "@/components/opngw/collection-page"
import {
  FACETS,
  SORTERS,
  STORE_PRODUCTS,
  facetValues,
} from "@/examples/storefront"

/** A Load more button with a short loading state, detailed cards and a banner, in euros. */
export default function LoadMore() {
  const [query, setQuery] = React.useState<CollectionQuery>(
    EMPTY_COLLECTION_QUERY
  )
  const [loading, setLoading] = React.useState(false)
  const { items, total, counts } = applyCollectionQuery(
    STORE_PRODUCTS,
    FACETS,
    query,
    facetValues,
    { pageSize: 3, cumulative: true, sorters: SORTERS }
  )
  return (
    <CollectionPage
      className="w-full"
      title="Winter edit"
      banner={
        <div className="rounded-xl bg-gradient-to-r from-chart-1/20 to-chart-3/20 p-6 text-sm">
          Free shipping on orders over 100 €
        </div>
      }
      pagination="load-more"
      cardVariant="detailed"
      products={items}
      total={total}
      counts={counts}
      facets={FACETS.slice(0, 4)}
      query={query}
      loading={loading}
      onQueryChange={(next) => {
        if (next.page > query.page) {
          setLoading(true)
          setTimeout(() => {
            setLoading(false)
            setQuery(next)
          }, 500)
        } else setQuery(next)
      }}
      pageSize={3}
      onAddToCart={() => undefined}
      locale="de-DE"
      currency="EUR"
    />
  )
}
