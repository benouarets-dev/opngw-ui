"use client"

import {
  ConversionFunnel,
  SalesByChannel,
  ShopKpis,
  TopProducts,
} from "@/components/opngw/shop-analytics"
import { SHOP_DAYS, TOP_PRODUCTS } from "@/examples/commerce"

const week = SHOP_DAYS.slice(-7)

/** The widgets on their own, in euros and the German locale, for a custom dashboard. */
export default function ShopAnalyticsWidgets() {
  const money = { locale: "de-DE", currency: "EUR" }
  return (
    <div className="grid w-full gap-4">
      <ShopKpis days={week} previous={SHOP_DAYS.slice(-14, -7)} {...money} />
      <div className="grid gap-4 md:grid-cols-3">
        <ConversionFunnel days={week} locale="de-DE" />
        <TopProducts products={TOP_PRODUCTS} limit={4} {...money} />
        <SalesByChannel days={week} {...money} />
      </div>
    </div>
  )
}
