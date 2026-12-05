import { ShippingZones } from "@/components/opngw/shipping-zones"

/** A new shop before its first zone, in euros, without carriers or the rate checker. */
export default function ShippingZonesFirstSetup() {
  return (
    <ShippingZones
      className="w-full"
      countries={{ DE: "Germany", AT: "Austria", CH: "Switzerland" }}
      checker={false}
      locale="de-DE"
      currency="EUR"
    />
  )
}
