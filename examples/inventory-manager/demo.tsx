"use client"

import { InventoryManager } from "@/components/opngw/inventory-manager"
import {
  demoNow,
  INVENTORY,
  LOCALE,
  LOCATIONS,
  MOVEMENTS,
  TRANSFERS,
} from "@/examples/commerce"

/** Stock over three locations with low-stock alerts; adjust a row, create a transfer and mark it received, then read the history. */
export default function InventoryManagerDemo() {
  return (
    <InventoryManager
      className="w-full"
      locations={LOCATIONS}
      items={INVENTORY}
      movements={MOVEMENTS}
      transfers={TRANSFERS}
      now={demoNow}
      user="Mara Keller"
      locale={LOCALE}
    />
  )
}
