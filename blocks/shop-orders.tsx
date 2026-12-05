"use client"

import * as React from "react"
import { toast } from "sonner"

import { OrderList } from "@/components/opngw/order-list"
import { PageHeader } from "@/components/opngw/page-header"
import { Button } from "@/components/ui/button"
import { CURRENCY, LOCALE, ORDERS, ShopAdminHeader } from "@/examples/commerce"

/**
 * The shop's orders: saved views with counts, search, bulk fulfil, archive and tag, and pages;
 * bulk "Mark as fulfilled" fulfils every open unit of the selected orders.
 */
export default function ShopOrdersBlock() {
  const [orders, setOrders] = React.useState(ORDERS)
  return (
    <div className="min-h-svh bg-background">
      <ShopAdminHeader current="orders" />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6">
        <PageHeader title="Orders" description="Northwind Goods · all channels">
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast("Export started")}
          >
            Export
          </Button>
          <Button size="sm">Create order</Button>
        </PageHeader>
        <OrderList
          orders={orders}
          hrefFor={(o) => `/admin/orders/${o.id}`}
          onBulkAction={(action, ids) => {
            const pick = (o: (typeof orders)[number]) => ids.includes(o.id)
            if (action === "fulfill")
              setOrders((all) =>
                all.map((o) =>
                  pick(o)
                    ? {
                        ...o,
                        lines: o.lines.map((l) => ({
                          ...l,
                          fulfilled: l.quantity - l.refunded,
                        })),
                      }
                    : o
                )
              )
            if (action === "archive")
              setOrders((all) =>
                all.map((o) => (pick(o) ? { ...o, archived: true } : o))
              )
            if (action === "tag")
              setOrders((all) =>
                all.map((o) =>
                  pick(o) ? { ...o, tags: [...(o.tags ?? []), "priority"] } : o
                )
              )
            if (action === "packing-slips")
              toast(`${ids.length} packing slips sent to the printer`)
          }}
          locale={LOCALE}
          currency={CURRENCY}
        />
      </main>
    </div>
  )
}
