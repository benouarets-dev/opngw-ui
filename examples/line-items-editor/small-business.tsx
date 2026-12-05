"use client"

import { LineItemsEditor } from "@/components/opngw/line-items-editor"

/** A small business (§19 UStG) entering gross prices in Swiss francs: no VAT column totals. */
export default function LineItemsEditorSmallBusiness() {
  return (
    <LineItemsEditor
      locale="de-CH"
      currency="CHF"
      vatRates={[8.1, 2.6, 0]}
      defaultValue={{
        priceMode: "gross",
        smallBusiness: true,
        items: [
          {
            id: "1",
            kind: "item",
            description: "Fotoshooting\nHalbtag, inkl. Bildbearbeitung",
            quantity: 1,
            unit: "flat",
            unitPrice: 48000,
            discount: 0,
            vatRate: 8.1,
          },
          {
            id: "2",
            kind: "item",
            description: "Zusätzliche Bilder",
            quantity: 12,
            unit: "pcs",
            unitPrice: 1500,
            discount: 10,
            vatRate: 8.1,
          },
        ],
      }}
      className="w-full"
    />
  )
}
