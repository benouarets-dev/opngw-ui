"use client"

import * as React from "react"

import {
  OrderTracking,
  TrackingLookup,
} from "@/components/opngw/order-tracking"
import { SHIPMENT } from "@/examples/storefront"

/** The guest lookup: #1042 with any email finds the shipment, other numbers don't. */
export default function LookupTracking() {
  const [found, setFound] = React.useState(false)
  return found ? (
    <OrderTracking
      className="w-full max-w-2xl"
      shipment={{
        ...SHIPMENT,
        status: "delivered",
        deliveredAt: "2026-11-21T11:40:00Z",
      }}
    />
  ) : (
    <TrackingLookup
      className="w-full max-w-lg"
      onLookup={async (order) => {
        await new Promise((r) => setTimeout(r, 300))
        const ok = order.replace("#", "") === "1042"
        setFound(ok)
        return ok
      }}
    />
  )
}
