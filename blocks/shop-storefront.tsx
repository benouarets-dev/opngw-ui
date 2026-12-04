"use client"

import { StoreIcon } from "lucide-react"
import * as React from "react"

import type { FormState } from "@/components/opngw/action-form"
import { PageHeader } from "@/components/opngw/page-header"
import { CartButton, ProductGrid } from "@/components/opngw/product-grid"
import { SiteHeader } from "@/components/opngw/site-header"
import { products } from "@/examples/use-cases"

import { MockLink } from "./mock"

/**
 * A shop's catalogue: the site header with the cart's count, a title and the product grid. "Add
 * to cart" counts up, as the shop demo's Server Action does with the visitor's cart in KV.
 */
export default function ShopStorefrontBlock() {
  const [count, setCount] = React.useState(2)
  const addToCart = async (
    _: FormState,
    data: FormData
  ): Promise<FormState> => {
    await new Promise((r) => setTimeout(r, 300))
    setCount((c) => c + Number(data.get("quantity") ?? 1))
    return { ok: true }
  }
  return (
    <div className="min-h-svh bg-background">
      <SiteHeader
        brand={
          <>
            <StoreIcon className="size-5" /> Northwind Goods
          </>
        }
        nav={[
          { href: "/", label: "Shop", current: true },
          { href: "/orders", label: "Orders" },
          { href: "/admin", label: "Admin" },
        ]}
        actions={<CartButton href="/cart" count={count} linkAs={MockLink} />}
        linkAs={MockLink}
      />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8">
        <PageHeader
          title="Everyday goods"
          description="Small things, made well. Shipped from our warehouse in two days."
        />
        <ProductGrid
          products={products}
          addToCart={addToCart}
          linkAs={MockLink}
        />
      </main>
    </div>
  )
}
