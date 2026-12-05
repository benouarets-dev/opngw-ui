"use client"

import { OrderDetail } from "@/components/opngw/order-detail"
import { CURRENCY, LOCALE, ORDERS } from "@/examples/commerce"

const order = ORDERS.find(
  (o) => o.payment === "partially_refunded" && o.fulfillments?.length
)!

/** A delivered order with a partial refund: the fulfilment card with tracking and the net payment. */
export default function OrderDetailFulfilled() {
  return (
    <OrderDetail
      className="w-full"
      order={order}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
