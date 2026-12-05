"use client"

import * as React from "react"

import {
  applyCollectionQuery,
  CollectionPage,
  EMPTY_COLLECTION_QUERY,
} from "@/components/opngw/collection-page"
import { CompareTray } from "@/components/opngw/product-compare"
import { Button } from "@/components/ui/button"
import {
  CURRENCY,
  FACETS,
  LOCALE,
  SORTERS,
  STORE_PRODUCTS,
  StoreShell,
  facetValues,
  storeProduct,
  useDemoCart,
} from "@/examples/storefront"

/**
 * A storefront collection page: header with instant search and the cart drawer, faceted filters
 * (availability, price range, type, colour, size, rating) in a sidebar or a drawer on phones,
 * active chips, sort, quick-add cards that open the cart, wishlist hearts and numbered pages.
 */
export default function StoreCollectionBlock() {
  const cart = useDemoCart([])
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState(EMPTY_COLLECTION_QUERY)
  const [wished, setWished] = React.useState<string[]>([])
  const [compare, setCompare] = React.useState<string[]>(["p6", "p7"])
  const { items, total, counts } = applyCollectionQuery(
    STORE_PRODUCTS,
    FACETS,
    query,
    facetValues,
    { pageSize: 9, sorters: SORTERS }
  )
  return (
    <StoreShell
      current="shop"
      cart={cart}
      cartOpen={open}
      onCartOpenChange={setOpen}
    >
      <nav
        aria-label="Breadcrumb"
        className="mb-4 text-sm text-muted-foreground"
      >
        Home / <span className="text-foreground">All products</span>
      </nav>
      <CollectionPage
        title="All products"
        description="Everyday clothing and goods, made to last. Free shipping over $150."
        products={items}
        total={total}
        counts={counts}
        facets={FACETS}
        query={query}
        onQueryChange={setQuery}
        pageSize={9}
        onAddToCart={(id, size) => {
          cart.add(id, size)
          setOpen(true)
        }}
        wished={wished}
        onToggleWishlist={(id) =>
          setWished((w) =>
            w.includes(id) ? w.filter((x) => x !== id) : [...w, id]
          )
        }
        locale={LOCALE}
        currency={CURRENCY}
      />
      <div className="sticky bottom-4 mt-8 flex justify-center">
        {compare.length > 0 ? (
          <CompareTray
            className="w-full max-w-xl"
            products={compare.map(storeProduct)}
            onRemove={(id) => setCompare((c) => c.filter((x) => x !== id))}
            onClear={() => setCompare([])}
            onCompare={() => undefined}
          />
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCompare(["p6", "p7"])}
          >
            Compare jackets
          </Button>
        )}
      </div>
    </StoreShell>
  )
}
