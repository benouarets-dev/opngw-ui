"use client"

import { ShippingZones } from "@/components/opngw/shipping-zones"
import {
  CARRIERS,
  COUNTRIES,
  CURRENCY,
  LOCALE,
  SHIPPING,
} from "@/examples/commerce"

/** Domestic, North America and Europe with flat, free-above, weight, price and carrier rates; try the rate checker. */
export default function ShippingZonesDemo() {
  return (
    <ShippingZones
      className="w-full"
      defaultValue={SHIPPING}
      countries={COUNTRIES}
      carriers={CARRIERS}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
