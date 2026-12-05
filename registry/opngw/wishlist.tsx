"use client"

import * as React from "react"
import { HeartIcon, Share2Icon, ShoppingBagIcon, XIcon } from "lucide-react"

import {
  formatMoney,
  type MoneyFormat,
} from "@/components/opngw/commerce-format"
import { EmptyState } from "@/components/opngw/empty-state"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The texts of the wishlist; `{count}` and `{price}` are filled in. */
export interface WishlistLabels {
  add: string
  remove: string
  title: string
  count: string
  moveToCart: string
  addAllToCart: string
  share: string
  shared: string
  soldOut: string
  priceDrop: string
  emptyTitle: string
  emptyDescription: string
}

export const WISHLIST_LABELS: WishlistLabels = {
  add: "Add to wishlist",
  remove: "Remove from wishlist",
  title: "Wishlist",
  count: "{count} saved",
  moveToCart: "Move to cart",
  addAllToCart: "Add all to cart",
  share: "Share list",
  shared: "Link copied",
  soldOut: "Sold out",
  priceDrop: "Price dropped from {price}",
  emptyTitle: "Your wishlist is empty",
  emptyDescription: "Tap the heart on a product to save it for later.",
}

/**
 * The heart toggle of a product: a round button that fills when the product is saved.
 * `aria-pressed` carries the state; `variant="inline"` is a plain icon-and-text button for
 * product pages.
 */
export function WishlistButton({
  wished,
  onToggle,
  variant = "icon",
  labels: custom,
  className,
}: {
  wished: boolean
  onToggle: () => void
  variant?: "icon" | "inline"
  labels?: Partial<Pick<WishlistLabels, "add" | "remove">>
  className?: string
}) {
  const labels = { ...WISHLIST_LABELS, ...custom }
  const icon = (
    <HeartIcon
      aria-hidden
      className={cn(
        "transition",
        wished && "fill-destructive text-destructive"
      )}
    />
  )
  if (variant === "inline") {
    return (
      <Button
        type="button"
        variant="outline"
        aria-pressed={wished}
        onClick={onToggle}
        className={className}
      >
        {icon}
        {wished ? labels.remove : labels.add}
      </Button>
    )
  }
  return (
    <Button
      type="button"
      variant="secondary"
      size="icon-sm"
      aria-pressed={wished}
      aria-label={wished ? labels.remove : labels.add}
      title={wished ? labels.remove : labels.add}
      onClick={onToggle}
      className={cn(
        "rounded-full bg-background/90 shadow-sm backdrop-blur",
        className
      )}
    >
      {icon}
    </Button>
  )
}

/** A saved product; money in cents. */
export interface WishlistItem {
  id: string
  name: string
  href: string
  image?: string
  price: number
  /** The price when it was saved; a lower `price` shows a price-drop note. */
  savedPrice?: number
  /** e.g. "Navy / M". */
  variant?: string
  soldOut?: boolean
}

/**
 * A saved-for-later list as a `grid` of cards or a `list` of rows: image, name, variant, price
 * (with a price-drop note against the saved price), Move to cart and remove. The header counts
 * the items and offers Add all to cart and Share (which copies `shareUrl`).
 */
export function Wishlist({
  items,
  onRemove,
  onMoveToCart,
  onAddAll,
  shareUrl,
  layout = "grid",
  locale,
  currency,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: MoneyFormat & {
  items: WishlistItem[]
  onRemove: (id: string) => void
  onMoveToCart?: (id: string) => void
  onAddAll?: () => void
  /** Shown with a Share button that copies it. */
  shareUrl?: string
  layout?: "grid" | "list"
  linkAs?: React.ElementType
  labels?: Partial<WishlistLabels>
  className?: string
}) {
  const labels = { ...WISHLIST_LABELS, ...custom }
  const [copied, setCopied] = React.useState(false)
  const money = (c: number) => formatMoney(c, { locale, currency })
  return (
    <section
      data-slot="wishlist"
      className={cn("flex flex-col gap-4", className)}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">{labels.title}</h2>
          <p className="text-sm text-muted-foreground">
            {labels.count.replace("{count}", String(items.length))}
          </p>
        </div>
        <div className="flex gap-2">
          {shareUrl && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                void navigator.clipboard?.writeText(shareUrl)
                setCopied(true)
              }}
            >
              <Share2Icon />
              <span aria-live="polite">
                {copied ? labels.shared : labels.share}
              </span>
            </Button>
          )}
          {onAddAll && items.length > 0 && (
            <Button size="sm" onClick={onAddAll}>
              <ShoppingBagIcon />
              {labels.addAllToCart}
            </Button>
          )}
        </div>
      </header>
      {items.length === 0 ? (
        <EmptyState
          icon={HeartIcon}
          title={labels.emptyTitle}
          description={labels.emptyDescription}
        />
      ) : (
        <ul
          className={cn(
            layout === "grid"
              ? "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"
              : "divide-y rounded-xl border"
          )}
        >
          {items.map((item) => {
            const dropped =
              item.savedPrice !== undefined && item.savedPrice > item.price
            const info = (
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <LinkAs
                  href={item.href}
                  className="line-clamp-1 font-medium hover:underline"
                >
                  {item.name}
                </LinkAs>
                {item.variant && (
                  <span className="text-xs text-muted-foreground">
                    {item.variant}
                  </span>
                )}
                <span className="text-sm font-semibold tabular-nums">
                  {money(item.price)}
                </span>
                {dropped && (
                  <span className="text-xs text-success">
                    {labels.priceDrop.replace(
                      "{price}",
                      money(item.savedPrice!)
                    )}
                  </span>
                )}
              </div>
            )
            const move = onMoveToCart && (
              <Button
                size="sm"
                variant={layout === "grid" ? "outline" : "default"}
                disabled={item.soldOut}
                onClick={() => onMoveToCart(item.id)}
                className={layout === "grid" ? "w-full" : undefined}
              >
                {item.soldOut ? labels.soldOut : labels.moveToCart}
              </Button>
            )
            const remove = (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`${labels.remove}: ${item.name}`}
                onClick={() => onRemove(item.id)}
              >
                <XIcon />
              </Button>
            )
            const image = (
              <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                {item.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image}
                    alt=""
                    className={cn(
                      "size-full object-cover",
                      item.soldOut && "opacity-50 grayscale"
                    )}
                  />
                )}
              </div>
            )
            return layout === "grid" ? (
              <li key={item.id} className="relative flex flex-col gap-2">
                {image}
                <div className="absolute top-1 right-1">{remove}</div>
                {info}
                {move}
              </li>
            ) : (
              <li key={item.id} className="flex items-center gap-3 p-3">
                <div className="w-16 shrink-0">{image}</div>
                {info}
                <div className="flex items-center gap-1">
                  {move}
                  {remove}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
