"use client"

import { OrderList } from "@/components/opngw/order-list"
import { CURRENCY, LOCALE, ORDERS } from "@/examples/commerce"

/** The compact list for a sidebar next to an order, starting on the Unfulfilled view. */
export default function OrderListCompact() {
  return (
    <OrderList
      className="w-full max-w-xl"
      compact
      orders={ORDERS}
      view="unfulfilled"
      pageSize={6}
      hrefFor={(o) => `#${o.id}`}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
