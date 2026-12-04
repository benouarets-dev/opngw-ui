"use client"

import { ImageIcon, PackageSearchIcon, ShoppingBagIcon } from "lucide-react"

import { type Action, ActionForm } from "@/components/opngw/action-form"
import { EmptyState } from "@/components/opngw/empty-state"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

/** A product as a card shows it; prices come formatted. */
export interface ProductSummary {
  id: string
  name: string
  href: string
  /** The price, formatted (e.g. `€24.00`). */
  price: string
  /** The old price, struck through, for a sale. */
  compareAtPrice?: string
  imageUrl?: string
  imageAlt?: string
  description?: string
  /** A short tag on the image (New, Sale, Last items). */
  badge?: string
  soldOut?: boolean
}

/** The texts of the product grid. */
export interface ProductGridLabels {
  addToCart: string
  added: string
  soldOut: string
  noImage: string
  emptyTitle: string
  emptyDescription: string
}

export const PRODUCT_GRID_LABELS: ProductGridLabels = {
  addToCart: "Add to cart",
  added: "Added to cart",
  soldOut: "Sold out",
  noImage: "No image",
  emptyTitle: "No products yet",
  emptyDescription: "Products you add appear here.",
}

/** The product's image in a square frame, or a placeholder. */
export function ProductImage({
  src,
  alt,
  noImage = PRODUCT_GRID_LABELS.noImage,
  className,
}: {
  src?: string
  alt: string
  noImage?: string
  className?: string
}) {
  return (
    <div
      className={cn(
        "relative aspect-square overflow-hidden rounded-lg bg-muted",
        className
      )}
    >
      {src ? (
        // A plain <img>: images come from the application (a bucket route), any size.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="size-full object-cover transition-transform duration-300 group-hover/product:scale-[1.03]"
        />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-1 text-xs text-muted-foreground">
          <ImageIcon aria-hidden className="size-6" />
          {noImage}
        </div>
      )}
    </div>
  )
}

/**
 * One product: image, name, price and an "Add to cart" button. The button submits `productId`
 * and `quantity=1` to `addToCart` (a Server Action); without it the card is only a link.
 */
export function ProductCard({
  product,
  addToCart,
  labels: custom,
  linkAs: LinkAs = "a",
}: {
  product: ProductSummary
  addToCart?: Action
  labels?: Partial<ProductGridLabels>
  linkAs?: React.ElementType
}) {
  const labels = { ...PRODUCT_GRID_LABELS, ...custom }
  return (
    <article
      data-slot="product-card"
      className="group/product flex flex-col gap-3"
    >
      <LinkAs href={product.href} className="relative block rounded-lg">
        <ProductImage
          src={product.imageUrl}
          alt={product.imageAlt ?? product.name}
          noImage={labels.noImage}
        />
        {(product.badge || product.soldOut) && (
          <Badge
            variant={product.soldOut ? "secondary" : "default"}
            className="absolute top-2 left-2"
          >
            {product.soldOut ? labels.soldOut : product.badge}
          </Badge>
        )}
      </LinkAs>
      <div className="flex flex-1 flex-col gap-1">
        <LinkAs
          href={product.href}
          className="line-clamp-1 font-medium hover:underline"
        >
          {product.name}
        </LinkAs>
        {product.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {product.description}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <p className="flex items-baseline gap-1.5 tabular-nums">
            <span className="font-semibold">{product.price}</span>
            {product.compareAtPrice && (
              <span className="text-sm text-muted-foreground line-through">
                {product.compareAtPrice}
              </span>
            )}
          </p>
          {addToCart && !product.soldOut && (
            <ActionForm
              action={addToCart}
              submit={labels.addToCart}
              success={labels.added}
              size="sm"
              variant="outline"
            >
              <input type="hidden" name="productId" value={product.id} />
              <input type="hidden" name="quantity" value="1" />
            </ActionForm>
          )}
        </div>
      </div>
    </article>
  )
}

/**
 * A shop's catalogue: a responsive grid of product cards (two columns on phones, up to four on
 * wide screens), with an empty state when there is nothing to sell yet.
 */
export function ProductGrid({
  products,
  addToCart,
  labels: custom,
  linkAs,
  empty,
  className,
}: {
  products: ProductSummary[]
  addToCart?: Action
  labels?: Partial<ProductGridLabels>
  linkAs?: React.ElementType
  /** Replaces the empty state (e.g. with a link to the admin page). */
  empty?: React.ReactNode
  className?: string
}) {
  const labels = { ...PRODUCT_GRID_LABELS, ...custom }
  if (products.length === 0) {
    return (
      empty ?? (
        <EmptyState
          icon={PackageSearchIcon}
          title={labels.emptyTitle}
          description={labels.emptyDescription}
        />
      )
    )
  }
  return (
    <div
      data-slot="product-grid"
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4",
        className
      )}
    >
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          addToCart={addToCart}
          labels={labels}
          linkAs={linkAs}
        />
      ))}
    </div>
  )
}

/** The cart button of a shop header: a bag icon with the number of items. */
export function CartButton({
  href,
  count,
  label = "Cart",
  linkAs: LinkAs = "a",
}: {
  href: string
  count: number
  label?: string
  linkAs?: React.ElementType
}) {
  return (
    <LinkAs
      href={href}
      data-slot="cart-button"
      className="relative inline-flex size-8 items-center justify-center rounded-lg transition-colors hover:bg-muted"
    >
      <ShoppingBagIcon aria-hidden className="size-4" />
      <span className="sr-only">
        {label} ({count})
      </span>
      {count > 0 && (
        <span
          aria-hidden
          className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground tabular-nums"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </LinkAs>
  )
}
