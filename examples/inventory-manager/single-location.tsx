"use client"

import { InventoryManager } from "@/components/opngw/inventory-manager"
import { demoNow, INVENTORY, LOCALE } from "@/examples/commerce"

/** One shop with one stock room: no transfers needed, the history tab opens first. */
export default function InventoryManagerSingle() {
  return (
    <InventoryManager
      className="w-full"
      defaultTab="history"
      locations={[{ id: "wh", name: "Stock room" }]}
      items={INVENTORY.slice(0, 6).map((i) => ({
        ...i,
        stock: { wh: i.stock.wh! },
      }))}
      now={demoNow}
      locale={LOCALE}
    />
  )
}
