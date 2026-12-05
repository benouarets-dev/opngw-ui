"use client"

import { InventoryManager } from "@/components/opngw/inventory-manager"
import { PageHeader } from "@/components/opngw/page-header"
import { ReturnsManager } from "@/components/opngw/returns-manager"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import {
  CURRENCY,
  demoNow,
  INVENTORY,
  LOCALE,
  LOCATIONS,
  MOVEMENTS,
  RETURNS,
  ShopAdminHeader,
  TRANSFERS,
} from "@/examples/commerce"

/**
 * Stock and returns: inventory over three locations with low-stock alerts, adjustments,
 * transfers and history, and the returns queue from request to refund or exchange.
 */
export default function ShopInventoryBlock() {
  return (
    <div className="min-h-svh bg-background">
      <ShopAdminHeader current="inventory" />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6">
        <PageHeader
          title="Inventory"
          description="3 locations · counted daily"
        />
        <UnderlineTabs defaultValue="stock">
          <UnderlineTabsList>
            <UnderlineTabsTrigger value="stock">Stock</UnderlineTabsTrigger>
            <UnderlineTabsTrigger value="returns">Returns</UnderlineTabsTrigger>
          </UnderlineTabsList>
          <UnderlineTabsContent value="stock" className="pt-4">
            <InventoryManager
              locations={LOCATIONS}
              items={INVENTORY}
              movements={MOVEMENTS}
              transfers={TRANSFERS}
              now={demoNow}
              user="Mara Keller"
              locale={LOCALE}
            />
          </UnderlineTabsContent>
          <UnderlineTabsContent value="returns" className="pt-4">
            <ReturnsManager
              returns={RETURNS}
              restockingFeePercent={10}
              locale={LOCALE}
              currency={CURRENCY}
            />
          </UnderlineTabsContent>
        </UnderlineTabs>
      </main>
    </div>
  )
}
