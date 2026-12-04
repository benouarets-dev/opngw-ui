"use client"

import { type Action, ActionForm } from "@/components/opngw/action-form"
import {
  ProductImage,
  type ProductSummary,
} from "@/components/opngw/product-grid"
import { StatusBadge } from "@/components/opngw/status-badge"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

/** The texts of the product page. */
export interface ProductDetailLabels {
  quantity: string
  addToCart: string
  added: string
  inStock: string
  lowStock: string
  soldOut: string
  noImage: string
}

export const PRODUCT_DETAIL_LABELS: ProductDetailLabels = {
  quantity: "Quantity",
  addToCart: "Add to cart",
  added: "Added to cart",
  inStock: "In stock",
  lowStock: "Only {n} left",
  soldOut: "Sold out",
  noImage: "No image",
}

/**
 * A product's page: the image on the left; name, price, stock, description, a quantity field
 * and "Add to cart" on the right (stacked on phones). The form submits `productId` and
 * `quantity` to `addToCart`. `details` adds rows below (materials, shipping).
 */
export function ProductDetail({
  product,
  stock,
  lowStockAt = 5,
  addToCart,
  details,
  labels: custom,
}: {
  product: Omit<ProductSummary, "href"> & { href?: string }
  /** Items in stock; `undefined` hides the stock line. */
  stock?: number
  /** From this many items on down, "Only n left". */
  lowStockAt?: number
  addToCart: Action
  details?: React.ReactNode
  labels?: Partial<ProductDetailLabels>
}) {
  const labels = { ...PRODUCT_DETAIL_LABELS, ...custom }
  const soldOut = product.soldOut || stock === 0
  return (
    <div
      data-slot="product-detail"
      className="grid gap-8 md:grid-cols-2 md:gap-12"
    >
      <ProductImage
        src={product.imageUrl}
        alt={product.imageAlt ?? product.name}
        noImage={labels.noImage}
        className="rounded-xl"
      />
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            {product.name}
          </h1>
          <p className="flex items-baseline gap-2 text-xl tabular-nums">
            <span className="font-semibold">{product.price}</span>
            {product.compareAtPrice && (
              <span className="text-base text-muted-foreground line-through">
                {product.compareAtPrice}
              </span>
            )}
          </p>
          {stock !== undefined && (
            <div>
              {soldOut ? (
                <StatusBadge tone="neutral">{labels.soldOut}</StatusBadge>
              ) : stock <= lowStockAt ? (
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
                    <FieldLabel htmlFor="product-quantity">
                      {labels.quantity}
                    </FieldLabel>
                    <Input
                      id="product-quantity"
                      name="quantity"
                      type="number"
                      min={1}
                      max={stock ?? 99}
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
