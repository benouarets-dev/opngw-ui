"use client"

import * as React from "react"

import { type Action, ActionForm } from "@/components/opngw/action-form"
import {
  PRODUCT_GRID_LABELS,
  ProductImage,
  ProductPrice,
  type ProductSummary,
} from "@/components/opngw/product-grid"
import { StatusBadge } from "@/components/opngw/status-badge"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** The texts of the product page. */
export interface ProductDetailLabels {
  quantity: string
  addToCart: string
  added: string
  inStock: string
  lowStock: string
  soldOut: string
  noImage: string
  /** Read before a struck-through compare-at price. */
  compareAt?: string
  /** Read before the current price of a product on sale. */
  salePrice?: string
}

export const PRODUCT_DETAIL_LABELS: ProductDetailLabels = {
  quantity: "Quantity",
  addToCart: "Add to cart",
  added: "Added to cart",
  inStock: "In stock",
  lowStock: "Only {n} left",
  soldOut: "Sold out",
  noImage: "No image",
  compareAt: PRODUCT_GRID_LABELS.compareAt,
  salePrice: PRODUCT_GRID_LABELS.salePrice,
}

/**
 * A product's page: the image on the left; name, price, stock, description, a quantity field
 * and "Add to cart" on the right (stacked on phones). The form submits `productId` and
 * `quantity` to `addToCart`. `details` adds rows below (materials, shipping). A sold-out
 * product (`product.soldOut` or `stock` 0) shows its badge instead of the form.
 */
export function ProductDetail({
  product,
  stock,
  lowStockAt = 5,
  maxQuantity = 99,
  addToCart,
  taxNote,
  details,
  labels: custom,
  className,
}: {
  /** The product; prices come formatted, `soldOut` hides the form. */
  product: Omit<ProductSummary, "href"> & { href?: string }
  /** Items in stock; `undefined` hides the stock line. */
  stock?: number
  /** From this many items on down, "Only n left". */
  lowStockAt?: number
  /** The most items one order may take (capped by `stock`; default 99). */
  maxQuantity?: number
  /** The submit target: a Server Action receiving `productId` and `quantity`. */
  addToCart: Action
  /** A line under the price, e.g. "Incl. 19% VAT, plus shipping". */
  taxNote?: React.ReactNode
  /** Rows below the form (materials, shipping, returns). */
  details?: React.ReactNode
  labels?: Partial<ProductDetailLabels>
  className?: string
}) {
  const labels = { ...PRODUCT_DETAIL_LABELS, ...custom }
  const soldOut = product.soldOut || stock === 0
  const quantityId = React.useId()
  const max = Math.max(1, Math.min(maxQuantity, stock ?? maxQuantity))
  return (
    <div
      data-slot="product-detail"
      className={cn(
        "grid gap-8 md:grid-cols-2 md:gap-12 [&>*]:min-w-0",
        className
      )}
    >
      <ProductImage
        src={product.imageUrl}
        alt={product.imageAlt ?? product.name}
        noImage={labels.noImage}
        className="rounded-xl"
      />
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight break-words md:text-3xl">
            {product.name}
          </h1>
          <div className="flex flex-col gap-0.5">
            <ProductPrice
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              labels={labels}
              className="text-xl"
            />
            {taxNote && (
              <p className="text-xs text-muted-foreground">{taxNote}</p>
            )}
          </div>
          {(stock !== undefined || soldOut) && (
            <div>
              {soldOut ? (
                <StatusBadge tone="neutral">{labels.soldOut}</StatusBadge>
              ) : stock !== undefined && stock <= lowStockAt ? (
                <StatusBadge tone="warning">
                  {labels.lowStock.replace("{n}", String(stock))}
                </StatusBadge>
              ) : (
                <StatusBadge tone="success">{labels.inStock}</StatusBadge>
              )}
            </div>
          )}
        </div>
        {product.description && (
          <p className="leading-relaxed text-muted-foreground">
            {product.description}
          </p>
        )}
        {!soldOut && (
          <ActionForm
            action={addToCart}
            submit={labels.addToCart}
            success={labels.added}
            size="lg"
            layout={({ outcome, button }) => (
              <div className="flex flex-col gap-3">
                <input type="hidden" name="productId" value={product.id} />
                <div className="flex items-end gap-3">
                  <Field className="w-24">
                    <FieldLabel htmlFor={quantityId}>
                      {labels.quantity}
                    </FieldLabel>
                    <Input
                      id={quantityId}
                      name="quantity"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={max}
                      defaultValue={1}
                      required
                    />
                  </Field>
                  <div className="flex-1 [&_button]:w-full">{button}</div>
                </div>
                {outcome}
              </div>
            )}
          />
        )}
        {details && <div className="border-t pt-6">{details}</div>}
      </div>
    </div>
  )
}
