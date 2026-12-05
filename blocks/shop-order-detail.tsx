"use client"

import { toast } from "sonner"

import { OrderDetail } from "@/components/opngw/order-detail"
import {
  CURRENCY,
  DEMO_ORDER,
  demoNow,
  LOCALE,
  ShopAdminHeader,
} from "@/examples/commerce"

/**
 * One order: fulfil some units with a carrier and tracking number, print the packing slip and
 * label, refund an item with restock and shipping, comment on the timeline, edit notes and tags.
 */
export default function ShopOrderDetailBlock() {
  return (
    <div className="min-h-svh bg-background">
      <ShopAdminHeader current="orders" />
      <main className="mx-auto w-full max-w-6xl px-4 py-6">
        <OrderDetail
          order={DEMO_ORDER}
          onBack={() => toast("Back to orders")}
          onPrintPackingSlip={(o) => toast(`Packing slip ${o.number} printed`)}
          onPrintLabel={(o) => toast(`Shipping label ${o.number} printed`)}
          onFulfill={(f) => toast(`Fulfilled with ${f.carrier}`)}
          onRefund={() => toast("Refund issued")}
          customerHref="/admin/customers/c2"
          user="Mara Keller"
          now={demoNow}
          locale={LOCALE}
          currency={CURRENCY}
        />
      </main>
    </div>
  )
}
