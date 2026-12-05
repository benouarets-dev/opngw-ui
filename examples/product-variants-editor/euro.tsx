"use client"

import { ProductVariantsEditor } from "@/components/opngw/product-variants-editor"

/** German locale and euros with German labels; amounts are typed as "12,50". */
export default function ProductVariantsEditorEuro() {
  return (
    <ProductVariantsEditor
      className="w-full"
      locale="de-DE"
      currency="EUR"
      defaultPrice={2900}
      defaultValue={{
        options: [
          { id: "m", name: "Material", values: ["Baumwolle", "Leinen"] },
        ],
        variants: [
          {
            values: ["Baumwolle"],
            sku: "TASCHE-BW",
            price: 2900,
            compareAt: null,
            cost: 1100,
            stock: 40,
            barcode: "4006381333931",
            weight: 310,
            enabled: true,
          },
          {
            values: ["Leinen"],
            sku: "TASCHE-LN",
            price: 3900,
            compareAt: 4500,
            cost: 1600,
            stock: 8,
            barcode: "4006381333948",
            weight: 280,
            enabled: true,
          },
        ],
      }}
      labels={{
        optionsTitle: "Optionen",
        optionsDescription: "Jede Kombination der Werte wird eine Variante.",
        addOption: "Option hinzufügen",
        variantsTitle: "Varianten",
        variantsCount: "{count} Varianten",
        price: "Preis",
        compareAt: "Vergleichspreis",
        cost: "Einkauf",
        margin: "Marge",
        stock: "Bestand",
        weight: "Gewicht (g)",
        enabled: "Verfügbar",
        generateSkus: "SKUs erzeugen",
        totalStock: "Gesamtbestand",
      }}
    />
  )
}
