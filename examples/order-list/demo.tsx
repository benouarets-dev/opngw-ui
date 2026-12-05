"use client"

import * as React from "react"

import { OrderList } from "@/components/opngw/order-list"
import { CURRENCY, LOCALE, ORDERS } from "@/examples/commerce"

/** All orders with saved views, search, bulk actions and pages; the selected row is highlighted. */
export default function OrderListDemo() {
  const [orders, setOrders] = React.useState(ORDERS)
  const [open, setOpen] = React.useState<string>()
  return (
    <OrderList
      className="w-full"
      orders={orders}
      selectedId={open}
      onOpen={(order) => setOpen(order.id)}
      onBulkAction={(action, ids) => {
        if (action === "archive")
          setOrders((all) =>
            all.map((o) => (ids.includes(o.id) ? { ...o, archived: true } : o))
          )
        if (action === "tag")
          setOrders((all) =>
            all.map((o) =>
              ids.includes(o.id)
                ? { ...o, tags: [...(o.tags ?? []), "priority"] }
                : o
            )
          )
      }}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
