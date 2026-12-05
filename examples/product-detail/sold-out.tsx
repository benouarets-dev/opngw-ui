"use client"

import { ProductDetail } from "@/components/opngw/product-detail"
import { done, products } from "@/examples/use-cases"

/** A sold-out product: the badge replaces the form; `details` lists materials and shipping. */
export default function ProductDetailSoldOut() {
  return (
    <ProductDetail
      product={products[3]}
      addToCart={done}
      taxNote="Incl. 19% VAT, plus shipping"
      details={
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 text-sm">
          <dt className="text-muted-foreground">Material</dt>
          <dd>Powder-coated aluminium, linen cable</dd>
          <dt className="text-muted-foreground">Shipping</dt>
          <dd>Back in stock in about three weeks</dd>
        </dl>
      }
    />
  )
}
