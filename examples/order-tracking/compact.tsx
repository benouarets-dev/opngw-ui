"use client"

import { OrderTracking } from "@/components/opngw/order-tracking"
import { SHIPMENT } from "@/examples/storefront"

/** The compact progress bar and a delivery exception. */
export default function CompactTracking() {
  return (
    <OrderTracking
      className="w-full max-w-xl"
      variant="compact"
      historyLimit={2}
      shipment={{
        ...SHIPMENT,
        status: "exception",
        exception: "Recipient not at home — a new attempt follows tomorrow.",
        stageTimes: { ...SHIPMENT.stageTimes, out_for_delivery: undefined },
        events: [
          ...SHIPMENT.events,
          {
            at: "2026-11-21T15:02:00Z",
            description: "Delivery attempt failed",
            location: "San Francisco, CA",
          },
        ],
      }}
    />
  )
}
