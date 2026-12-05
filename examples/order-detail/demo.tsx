"use client"

import { toast } from "sonner"

import { OrderDetail } from "@/components/opngw/order-detail"
import { CURRENCY, DEMO_ORDER, demoNow, LOCALE } from "@/examples/commerce"

/** A paid order with nothing shipped: fulfil some units with a tracking number, then refund an item with restock and see the payment and timeline update. */
export default function OrderDetailDemo() {
  return (
    <OrderDetail
      className="w-full"
      order={DEMO_ORDER}
      now={demoNow}
      user="Mara Keller"
      onPrintPackingSlip={(o) =>
        toast(`Packing slip for ${o.number} sent to the printer`)
      }
      onPrintLabel={(o) => toast(`Label for ${o.number} sent to the printer`)}
      customerHref="#customer"
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
