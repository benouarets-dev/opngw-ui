"use client"

import { TaxSettings } from "@/components/opngw/tax-settings"
import { TAX } from "@/examples/commerce"

/** An EU shop above the €10,000 OSS threshold: prices include VAT, rates per country with reduced rates. */
export default function TaxSettingsDemo() {
  return (
    <TaxSettings
      className="w-full"
      defaultValue={TAX}
      euDistanceSales={1284000}
      previewPrice={4900}
      locale="en-IE"
      currency="EUR"
    />
  )
}
