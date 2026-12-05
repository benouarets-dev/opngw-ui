"use client"

import { OrderList } from "@/components/opngw/order-list"
import { PageHeader } from "@/components/opngw/page-header"
import { ShopAnalytics } from "@/components/opngw/shop-analytics"
import {
  CURRENCY,
  LOCALE,
  ORDERS,
  SHOP_DAYS,
  ShopAdminHeader,
  TOP_PRODUCTS,
} from "@/examples/commerce"

/**
 * The shop dashboard: sales, orders, average order value and conversion against the previous
 * period, sales by channel over time, the funnel, top products, and the orders to fulfil.
 */
export default function ShopDashboardBlock() {
  return (
    <div className="min-h-svh bg-background">
      <ShopAdminHeader current="dashboard" />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6">
        <PageHeader
          title="Good morning, Mara"
          description="Here is how Northwind Goods is doing."
        />
        <ShopAnalytics
          days={SHOP_DAYS}
          topProducts={TOP_PRODUCTS}
          defaultPeriod={30}
          locale={LOCALE}
          currency={CURRENCY}
        />
        <OrderList
          orders={ORDERS}
          view="unfulfilled"
          compact
          pageSize={5}
          hrefFor={(o) => `/admin/orders/${o.id}`}
          locale={LOCALE}
          currency={CURRENCY}
        />
      </main>
    </div>
  )
}
