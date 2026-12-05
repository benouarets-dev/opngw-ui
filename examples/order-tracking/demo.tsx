"use client"

import { OrderTracking } from "@/components/opngw/order-tracking"
import { LOCALE, SHIPMENT } from "@/examples/storefront"

/** Out for delivery: the five stages, carrier link, items and the scan history. */
export default function OrderTrackingDemo() {
  return (
    <OrderTracking
      className="w-full max-w-2xl"
      shipment={SHIPMENT}
      locale={LOCALE}
    />
  )
}
