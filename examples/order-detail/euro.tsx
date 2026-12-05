"use client"

import { OrderDetail } from "@/components/opngw/order-detail"
import { DEMO_ORDER, demoNow } from "@/examples/commerce"

/** The same order priced in euros with tax included and the German locale. */
export default function OrderDetailEuro() {
  return (
    <OrderDetail
      className="w-full"
      order={{ ...DEMO_ORDER, taxIncluded: true, tax: 3890 }}
      carriers={["DHL", "DPD", "Hermes", "GLS"]}
      now={demoNow}
      locale="de-DE"
      currency="EUR"
    />
  )
}
