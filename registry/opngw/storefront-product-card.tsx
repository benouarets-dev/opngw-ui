"use client"

import * as React from "react"
import { EyeIcon, ImageIcon, PlusIcon, StarIcon } from "lucide-react"

import {
  formatMoney,
  formatNumber,
  type MoneyFormat,
} from "@/components/opngw/commerce-format"
import { WishlistButton } from "@/components/opngw/wishlist"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** A product as storefront cards, carousels and lists show it; money in cents. */
export interface StorefrontProduct {
  id: string
  name: string
  href: string
  price: number
  /** The old price, struck through, for a sale. */
  compareAt?: number
  /** "From $28" when variants cost differently. */
  priceFrom?: boolean
  images: string[]
  imageAlt?: string
  vendor?: string
  /** A short teaser under the name (detailed and horizontal cards). */
  description?: string
  /** 0–5. */
  rating?: number
  reviewCount?: number
  /** A tag on the image (New, Bestseller); sale and sold out are added by themselves. */
  badge?: string
  soldOut?: boolean
  /** Colour dots under the name. */
  swatches?: { name: string; hex: string }[]
  /** Sizes for the quick-add card; without them it adds the default variant. */
  sizes?: { value: string; available?: boolean }[]
}

/** The texts of the product card; `{percent}`, `{price}` and `{count}` are filled in. */
export interface StorefrontProductCardLabels {
  addToCart: string
  quickAdd: string
  quickView: string
  chooseSize: string
  soldOut: string
  sale: string
  off: string
  from: string
  reviews: string
  rating: string
  moreColors: string
  noImage: string
  wishlistAdd: string
  wishlistRemove: string
}

export const STOREFRONT_PRODUCT_CARD_LABELS: StorefrontProductCardLabels = {
  addToCart: "Add to cart",
  quickAdd: "Quick add",
  quickView: "Quick view",
  chooseSize: "Choose a size",
  soldOut: "Sold out",
  sale: "Sale",
  off: "−{percent}%",
  from: "From {price}",
  reviews: "{count} reviews",
  rating: "Rated {rating} out of 5",
  moreColors: "+{count}",
  noImage: "No image",
  wishlistAdd: "Add to wishlist",
  wishlistRemove: "Remove from wishlist",
}

type Variant = "minimal" | "detailed" | "horizontal" | "quick-add"

/** The price line: current price, struck-through old price and the discount. */
export function ProductPrice({
  price,
  compareAt,
  from,
  showDiscount = true,
  size = "default",
  locale,
  currency,
  labels: custom,
  className,
}: MoneyFormat & {
  price: number
  compareAt?: number
  from?: boolean
  showDiscount?: boolean
  size?: "sm" | "default" | "lg"
  labels?: Partial<StorefrontProductCardLabels>
  className?: string
}) {
  const labels = { ...STOREFRONT_PRODUCT_CARD_LABELS, ...custom }
  const money = (c: number) => formatMoney(c, { locale, currency })
  const onSale = compareAt !== undefined && compareAt > price
  return (
    <p
      className={cn(
        "flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums",
        size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-base",
        className
      )}
    >
      <span className={cn("font-semibold", onSale && "text-destructive")}>
        {from ? labels.from.replace("{price}", money(price)) : money(price)}
      </span>
      {onSale && (
        <>
          <s className="text-[0.85em] text-muted-foreground">
            {money(compareAt)}
          </s>
          {showDiscount && (
            <span className="text-xs font-medium text-destructive">
              {labels.off.replace(
                "{percent}",
                String(Math.round((1 - price / compareAt) * 100))
              )}
            </span>
          )}
        </>
      )}
    </p>
  )
}

/** Five small stars with the average and count, for cards and summaries. */
export function RatingStars({
  rating,
  count,
  locale,
  size = "sm",
  labels: custom,
  className,
}: {
  rating: number
  count?: number
  locale?: string
  size?: "sm" | "default"
  labels?: Partial<StorefrontProductCardLabels>
  className?: string
}) {
  const labels = { ...STOREFRONT_PRODUCT_CARD_LABELS, ...custom }
  const label = labels.rating.replace(
    "{rating}",
    formatNumber(rating, locale, { maximumFractionDigits: 1 })
  )
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-muted-foreground",
        size === "sm" ? "text-xs" : "text-sm",
        className
      )}
    >
      <span role="img" aria-label={label} className="relative inline-flex">
        <span className="flex text-muted-foreground/30">
          {Array.from({ length: 5 }, (_, i) => (
            <StarIcon
              key={i}
              aria-hidden
              className={cn(
                "fill-current",
                size === "sm" ? "size-3.5" : "size-4"
              )}
            />
          ))}
        </span>
        <span
          className="absolute inset-y-0 left-0 flex overflow-hidden text-warning"
          style={{ width: `${(Math.max(0, Math.min(5, rating)) / 5) * 100}%` }}
        >
          {Array.from({ length: 5 }, (_, i) => (
            <StarIcon
              key={i}
              aria-hidden
              className={cn(
                "shrink-0 fill-current",
                size === "sm" ? "size-3.5" : "size-4"
              )}
            />
          ))}
        </span>
      </span>
      {count !== undefined && (
        <span className="tabular-nums">({formatNumber(count, locale)})</span>
      )}
    </span>
  )
}

/** The product image with a second image on hover and the badges. */
function CardMedia({
  product,
  hoverImage,
  labels,
  linkAs: LinkAs,
  className,
  children,
}: {
  product: StorefrontProduct
  hoverImage: boolean
  labels: StorefrontProductCardLabels
  linkAs: React.ElementType
  className?: string
  children?: React.ReactNode
}) {
  const [first, second] = product.images
  const onSale =
    product.compareAt !== undefined && product.compareAt > product.price
  return (
    <div
      className={cn(
        "relative aspect-square overflow-hidden rounded-xl bg-muted",
        className
      )}
    >
      <LinkAs
        href={product.href}
        tabIndex={-1}
        aria-hidden
        className="block size-full"
      >
        {first ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={first}
              alt=""
              loading="lazy"
              className={cn(
                "size-full object-cover transition duration-500 group-hover/card:scale-[1.04]",
                hoverImage && second && "group-hover/card:opacity-0"
              )}
            />
            {hoverImage && second && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={second}
                alt=""
                loading="lazy"
                className="absolute inset-0 size-full object-cover opacity-0 transition duration-500 group-hover/card:opacity-100"
              />
            )}
          </>
        ) : (
          <span className="flex size-full flex-col items-center justify-center gap-1 text-xs text-muted-foreground">
            <ImageIcon aria-hidden className="size-6" />
            {labels.noImage}
          </span>
        )}
      </LinkAs>
      <div className="pointer-events-none absolute top-2 left-2 flex flex-col items-start gap-1">
        {product.soldOut ? (
          <Badge variant="secondary">{labels.soldOut}</Badge>
        ) : (
          <>
            {product.badge && <Badge>{product.badge}</Badge>}
            {onSale && <Badge variant="destructive">{labels.sale}</Badge>}
          </>
        )}
      </div>
      {children}
    </div>
  )
}

/**
 * A storefront product card in four variants: `minimal` (image, name, price), `detailed`
 * (vendor, rating, swatches, teaser and an Add to cart button), `horizontal` (image beside the
 * text, for lists and search) and `quick-add` (sizes or a + button over the image on hover).
 * The second image shows on hover; a heart toggles the wishlist when `onToggleWishlist` is set,
 * and an eye button calls `onQuickView`. Money is in cents and formatted with `locale` and
 * `currency`.
 */
export function StorefrontProductCard({
  product,
  variant = "minimal",
  onAddToCart,
  onQuickView,
  wished,
  onToggleWishlist,
  hoverImage = true,
  locale,
  currency,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: MoneyFormat & {
  product: StorefrontProduct
  variant?: Variant
  /** Adds the product (and the chosen size of a quick-add card). */
  onAddToCart?: (productId: string, size?: string) => void
  onQuickView?: (productId: string) => void
  wished?: boolean
  onToggleWishlist?: (productId: string) => void
  /** Cross-fades to the second image on hover. */
  hoverImage?: boolean
  linkAs?: React.ElementType
  labels?: Partial<StorefrontProductCardLabels>
  className?: string
}) {
  const labels = { ...STOREFRONT_PRODUCT_CARD_LABELS, ...custom }
  const name = (
    <LinkAs
      href={product.href}
      className="line-clamp-2 font-medium after:absolute after:inset-0 hover:underline"
    >
      {product.name}
    </LinkAs>
  )
  const price = (
    <ProductPrice
      price={product.price}
      compareAt={product.compareAt}
      from={product.priceFrom}
      locale={locale}
      currency={currency}
      labels={labels}
      size={variant === "horizontal" ? "sm" : "default"}
    />
  )
  const overlays = (
    <div className="absolute top-2 right-2 z-10 flex flex-col gap-1">
      {onToggleWishlist && (
        <WishlistButton
          wished={!!wished}
          onToggle={() => onToggleWishlist(product.id)}
          labels={{ add: labels.wishlistAdd, remove: labels.wishlistRemove }}
        />
      )}
      {onQuickView && (
        <Button
          variant="secondary"
          size="icon-sm"
          className="rounded-full opacity-0 shadow-sm transition group-hover/card:opacity-100 focus-visible:opacity-100"
          onClick={() => onQuickView(product.id)}
          aria-label={`${labels.quickView}: ${product.name}`}
        >
          <EyeIcon />
        </Button>
      )}
    </div>
  )
  const swatches = product.swatches && product.swatches.length > 0 && (
    <ul
      className="flex items-center gap-1"
      aria-label={product.swatches.map((s) => s.name).join(", ")}
    >
      {product.swatches.slice(0, 4).map((s) => (
        <li
          key={s.name}
          title={s.name}
          className="size-3.5 rounded-full border border-black/10"
          style={{ background: s.hex }}
        />
      ))}
      {product.swatches.length > 4 && (
        <li className="text-xs text-muted-foreground">
          {labels.moreColors.replace(
            "{count}",
            String(product.swatches.length - 4)
          )}
        </li>
      )}
    </ul>
  )

  if (variant === "horizontal") {
    return (
      <article
        data-slot="storefront-product-card"
        data-variant={variant}
        className={cn(
          "group/card relative flex gap-4 rounded-xl p-2 hover:bg-muted/50",
          className
        )}
      >
        <CardMedia
          product={product}
          hoverImage={false}
          labels={labels}
          linkAs={LinkAs}
          className="size-24 shrink-0 rounded-lg sm:size-28 [&>div]:hidden"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1 py-1">
          {product.vendor && (
            <span className="text-xs text-muted-foreground">
              {product.vendor}
            </span>
          )}
          {name}
          {product.rating !== undefined && (
            <RatingStars
              rating={product.rating}
              count={product.reviewCount}
              locale={locale}
              labels={labels}
            />
          )}
          {product.description && (
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {product.description}
            </p>
          )}
          <div className="mt-auto flex items-end justify-between gap-2">
            {price}
            {onAddToCart && !product.soldOut && (
              <Button
                size="sm"
                variant="outline"
                className="relative z-10"
                onClick={() => onAddToCart(product.id)}
              >
                {labels.addToCart}
              </Button>
            )}
          </div>
        </div>
      </article>
    )
  }

  return (
    <article
      data-slot="storefront-product-card"
      data-variant={variant}
      className={cn("group/card relative flex flex-col gap-3", className)}
    >
      <CardMedia
        product={product}
        hoverImage={hoverImage}
        labels={labels}
        linkAs={LinkAs}
      >
        {overlays}
        {variant === "quick-add" && !product.soldOut && onAddToCart && (
          <QuickAdd product={product} onAdd={onAddToCart} labels={labels} />
        )}
      </CardMedia>
      <div className="flex flex-1 flex-col gap-1">
        {variant === "detailed" && product.vendor && (
          <span className="text-xs tracking-wide text-muted-foreground uppercase">
            {product.vendor}
          </span>
        )}
        {name}
        {variant === "detailed" && product.rating !== undefined && (
          <RatingStars
            rating={product.rating}
            count={product.reviewCount}
            locale={locale}
            labels={labels}
          />
        )}
        {price}
        {variant !== "minimal" && swatches}
        {variant === "detailed" && product.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {product.description}
          </p>
        )}
      </div>
      {variant === "detailed" && onAddToCart && (
        <Button
          variant="outline"
          className="relative z-10"
          disabled={product.soldOut}
          onClick={() => onAddToCart(product.id)}
        >
          {product.soldOut ? labels.soldOut : labels.addToCart}
        </Button>
      )}
    </article>
  )
}

function QuickAdd({
  product,
  onAdd,
  labels,
}: {
  product: StorefrontProduct
  onAdd: (id: string, size?: string) => void
  labels: StorefrontProductCardLabels
}) {
  if (!product.sizes?.length) {
    return (
      <Button
        size="icon"
        className="absolute right-2 bottom-2 z-10 rounded-full shadow-md"
        onClick={() => onAdd(product.id)}
        aria-label={`${labels.addToCart}: ${product.name}`}
      >
        <PlusIcon />
      </Button>
    )
  }
  return (
    <div className="absolute inset-x-2 bottom-2 z-10 translate-y-2 rounded-lg bg-background/95 p-2 opacity-0 shadow-md backdrop-blur transition group-hover/card:translate-y-0 group-hover/card:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 max-sm:translate-y-0 max-sm:opacity-100">
      <p className="mb-1.5 text-center text-xs font-medium">
        {labels.quickAdd}
      </p>
      <div
        role="group"
        aria-label={labels.chooseSize}
        className="flex flex-wrap justify-center gap-1"
      >
        {product.sizes.map((s) => (
          <button
            key={s.value}
            type="button"
            disabled={s.available === false}
            onClick={() => onAdd(product.id, s.value)}
            aria-label={`${labels.addToCart}: ${product.name}, ${s.value}`}
            className="h-7 min-w-8 rounded-md border px-1.5 text-xs transition outline-none hover:bg-foreground hover:text-background focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:line-through disabled:opacity-40"
          >
            {s.value}
          </button>
        ))}
      </div>
    </div>
  )
}

/** A responsive grid of product cards (2 columns on phones, up to `columns` on wide screens). */
export function StorefrontProductGrid({
  columns = 4,
  className,
  children,
}: {
  columns?: 2 | 3 | 4 | 5
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      data-slot="storefront-product-grid"
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-8",
        columns >= 3 && "md:grid-cols-3",
        columns >= 4 && "lg:grid-cols-4",
        columns === 5 && "xl:grid-cols-5",
        className
      )}
    >
      {children}
    </div>
  )
}
