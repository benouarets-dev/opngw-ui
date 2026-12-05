import { type Material, MaterialList } from "@/components/opngw/material-list"

const materials: Material[] = [
  {
    id: "m-1",
    articleNumber: "HZG-2210",
    name: "Heizkörper Typ 22, 600×1000 mm, weiß",
    quantity: 3,
    unit: "Stk",
    purchasePrice: 14250,
    salePrice: 21900,
    source: "ordered",
  },
  {
    id: "m-2",
    articleNumber: "ROH-1620",
    name: "Mehrschichtverbundrohr 16×2, Rolle",
    quantity: 24,
    unit: "m",
    purchasePrice: 210,
    salePrice: 395,
    source: "warehouse",
  },
  {
    id: "m-3",
    articleNumber: "FIT-0816",
    name: "Pressfitting Winkel 90° 16×2",
    quantity: 12,
    unit: "Stk",
    purchasePrice: 385,
    salePrice: 640,
    source: "warehouse",
  },
  {
    id: "m-4",
    articleNumber: "VEN-3305",
    name: "Thermostatventil-Unterteil, Eckform",
    quantity: 3,
    unit: "Stk",
    purchasePrice: 1890,
    salePrice: 2950,
    source: "ordered",
  },
]

/**
 * The materials of an invoiced job, read-only in German with EUR and `de-DE`: no search, no
 * scanner and no remove buttons, only the list and its totals.
 */
export default function MaterialListReadOnly() {
  return (
    <MaterialList
      materials={materials}
      readOnly
      locale="de-DE"
      currency="EUR"
      labels={{
        label: "Material",
        article: "Artikel",
        quantity: "Menge",
        unit: "Einheit",
        purchase: "EK",
        sale: "VK",
        source: "Herkunft",
        sources: { warehouse: "Lager", ordered: "Bestellt" },
        total: "Summe",
        empty: "Kein Material erfasst.",
        purchaseTotal: "Einkauf",
        saleTotal: "Verkauf (netto)",
        margin: "Marge",
        warehouseCount: "{n} aus dem Lager",
        orderedCount: "{n} bestellt",
      }}
      className="w-full"
    />
  )
}
