"use client"

import { TaxSettings } from "@/components/opngw/tax-settings"

/** US style: tax is added at checkout, state rates, no OSS card. */
export default function TaxSettingsUs() {
  return (
    <TaxSettings
      className="w-full"
      defaultValue={{
        pricesIncludeTax: false,
        chargeTaxOnShipping: false,
        oss: false,
        regions: [
          {
            id: "ca",
            country: "US",
            name: "United States",
            region: "California",
            rate: 7.25,
          },
          {
            id: "ny",
            country: "US",
            name: "United States",
            region: "New York",
            rate: 4,
          },
          {
            id: "tx",
            country: "US",
            name: "United States",
            region: "Texas",
            rate: 6.25,
          },
          {
            id: "or",
            country: "US",
            name: "United States",
            region: "Oregon",
            rate: 0,
          },
        ],
      }}
      previewPrice={6800}
      locale="en-US"
      currency="USD"
    />
  )
}
