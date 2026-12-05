"use client"

import { ShopAnalytics } from "@/components/opngw/shop-analytics"
import { CURRENCY, LOCALE, SHOP_DAYS, TOP_PRODUCTS } from "@/examples/commerce"

/** The analytics page: switch 7, 30 or 90 days; KPIs compare with the previous period. */
export default function ShopAnalyticsDemo() {
  return (
    <ShopAnalytics
      className="w-full"
      days={SHOP_DAYS}
      topProducts={TOP_PRODUCTS}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
