"use client"

import { toast } from "sonner"

import { CollectionEditor } from "@/components/opngw/collection-editor"
import { PageHeader } from "@/components/opngw/page-header"
import {
  ProductVariantsEditor,
  regenerateVariants,
} from "@/components/opngw/product-variants-editor"
import { SubscriptionPlans } from "@/components/opngw/subscription-plans"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Button } from "@/components/ui/button"
import {
  COLLECTION_PRODUCTS,
  CURRENCY,
  img,
  LOCALE,
  ShopAdminHeader,
  SUBSCRIPTION_PLANS,
} from "@/examples/commerce"

const options = [
  { id: "size", name: "Size", values: ["S", "M", "L", "XL"] },
  { id: "color", name: "Colour", values: ["Sand", "Navy", "White"] },
]
const variants = regenerateVariants(options, [], [], {
  sku: "",
  price: 6800,
  compareAt: 8500,
  cost: 2900,
  stock: 8,
  barcode: "",
  weight: 240,
  enabled: true,
}).map((v, i) => ({ ...v, stock: (i * 7) % 19, imageUrl: img("linen-shirt") }))

/**
 * A product in the admin: the variant matrix of the linen shirt (options, bulk edit, SKUs), the
 * collections it is in, and the subscription plans it can be sold with.
 */
export default function ShopProductsAdminBlock() {
  return (
    <div className="min-h-svh bg-background">
      <ShopAdminHeader current="products" />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6">
        <PageHeader
          title="Linen shirt"
          description="Shirts · Northwind · Active"
        >
          <Button size="sm" onClick={() => toast("Product saved")}>
            Save
          </Button>
        </PageHeader>
        <UnderlineTabs defaultValue="variants">
          <UnderlineTabsList>
            <UnderlineTabsTrigger value="variants">
              Variants
            </UnderlineTabsTrigger>
            <UnderlineTabsTrigger value="collection">
              Collection
            </UnderlineTabsTrigger>
            <UnderlineTabsTrigger value="plans">
              Subscriptions
            </UnderlineTabsTrigger>
          </UnderlineTabsList>
          <UnderlineTabsContent value="variants" className="pt-4">
            <ProductVariantsEditor
              defaultValue={{ options, variants }}
              skuPrefix="LIN"
              defaultPrice={6800}
              images={[
                { url: img("linen-shirt"), alt: "Front" },
                { url: img("linen-shirt-2"), alt: "Back" },
                { url: img("linen-shirt-3"), alt: "Detail" },
              ]}
              locale={LOCALE}
              currency={CURRENCY}
            />
          </UnderlineTabsContent>
          <UnderlineTabsContent value="collection" className="pt-4">
            <CollectionEditor
              products={COLLECTION_PRODUCTS}
              defaultValue={{
                title: "Summer shirts",
                description: "Light fabrics for warm days.",
                type: "automated",
                match: "all",
                rules: [
                  {
                    id: "r1",
                    field: "type",
                    operator: "equals",
                    value: "Shirts",
                  },
                ],
                sort: "best_selling",
                productIds: [],
              }}
              locale={LOCALE}
              currency={CURRENCY}
            />
          </UnderlineTabsContent>
          <UnderlineTabsContent value="plans" className="pt-4">
            <SubscriptionPlans
              defaultValue={SUBSCRIPTION_PLANS}
              examplePrice={6800}
              locale={LOCALE}
              currency={CURRENCY}
            />
          </UnderlineTabsContent>
        </UnderlineTabs>
      </main>
    </div>
  )
}
