"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "lucide-react"

import {
  formatMoney,
  type MoneyFormat,
} from "@/components/opngw/commerce-format"
import {
  StorefrontProductCard,
  type StorefrontProduct,
  type StorefrontProductCardLabels,
} from "@/components/opngw/storefront-product-card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

/** The texts of the carousel and the bundle; `{count}` and `{total}` are filled in. */
export interface ProductCarouselLabels {
  previous: string
  next: string
  add: string
  added: string
  bundleTitle: string
  thisItem: string
  bundleTotal: string
  addBundle: string
  bundleSaving: string
}

export const PRODUCT_CAROUSEL_LABELS: ProductCarouselLabels = {
  previous: "Scroll back",
  next: "Scroll forward",
  add: "Add",
  added: "Added",
  bundleTitle: "Frequently bought together",
  thisItem: "This item",
  bundleTotal: "Total for {count} items",
  addBundle: "Add {count} to cart",
  bundleSaving: "Save {amount} as a bundle",
}

/**
 * A row of products that scrolls sideways (snap points, arrow buttons, swipe) for upsells,
 * cross-sells, "Recently viewed" or "You may also like". `variant="cards"` shows full
 * StorefrontProductCards (`cardVariant` picks theirs); `variant="compact"` shows small tiles with
 * a one-tap Add, for cart drawers and checkout upsells.
 */
export function ProductCarousel({
  title,
  action,
  products,
  variant = "cards",
  cardVariant = "minimal",
  onAddToCart,
  wished,
  onToggleWishlist,
  locale,
  currency,
  linkAs,
  labels: custom,
  cardLabels,
  className,
}: MoneyFormat & {
  title?: React.ReactNode
  /** Top-right slot, e.g. a "View all" link. */
  action?: React.ReactNode
  products: StorefrontProduct[]
  variant?: "cards" | "compact"
  cardVariant?: React.ComponentProps<typeof StorefrontProductCard>["variant"]
  onAddToCart?: (productId: string, size?: string) => void
  /** Ids of saved products. */
  wished?: string[]
  onToggleWishlist?: (productId: string) => void
  linkAs?: React.ElementType
  labels?: Partial<ProductCarouselLabels>
  cardLabels?: Partial<StorefrontProductCardLabels>
  className?: string
}) {
  const labels = { ...PRODUCT_CAROUSEL_LABELS, ...custom }
  const track = React.useRef<HTMLDivElement>(null)
  const [added, setAdded] = React.useState<string[]>([])
  const scroll = (dir: number) =>
    track.current?.scrollBy({
      left: dir * track.current.clientWidth * 0.8,
      behavior: "smooth",
    })
  const compact = variant === "compact"
  const LinkAs = linkAs ?? "a"
  return (
    <section
      data-slot="product-carousel"
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      {(title || action || !compact) && (
        <header className="flex items-center justify-between gap-2">
          {title && (
            <h2
              className={cn("font-semibold", compact ? "text-sm" : "text-lg")}
            >
              {title}
            </h2>
          )}
          <div className="ml-auto flex items-center gap-1">
            {action}
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={labels.previous}
              onClick={() => scroll(-1)}
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={labels.next}
              onClick={() => scroll(1)}
            >
              <ChevronRightIcon />
            </Button>
          </div>
        </header>
      )}
      <div
        ref={track}
        className="-mx-1 flex snap-x snap-mandatory [scrollbar-width:thin] gap-4 overflow-x-auto scroll-smooth px-1 pb-2"
      >
        {products.map((product) =>
          compact ? (
            <div
              key={product.id}
              className="flex w-36 shrink-0 snap-start flex-col gap-1.5"
            >
              <div className="aspect-square overflow-hidden rounded-lg bg-muted">
                {product.images[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.images[0]}
                    alt=""
                    className="size-full object-cover"
                  />
                )}
              </div>
              <LinkAs
                href={product.href}
                className="line-clamp-1 text-sm font-medium hover:underline"
              >
                {product.name}
              </LinkAs>
              <div className="flex items-center justify-between gap-1">
                <span className="text-sm tabular-nums">
                  {formatMoney(product.price, { locale, currency })}
                </span>
                {onAddToCart && (
                  <Button
                    size="xs"
                    variant={
                      added.includes(product.id) ? "secondary" : "outline"
                    }
                    disabled={product.soldOut}
                    aria-label={`${labels.add}: ${product.name}`}
                    onClick={() => {
                      onAddToCart(product.id)
                      setAdded((a) => [...a, product.id])
                    }}
                  >
                    {added.includes(product.id) ? (
                      labels.added
                    ) : (
                      <>
                        <PlusIcon />
                        {labels.add}
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <StorefrontProductCard
              key={product.id}
              product={product}
              variant={cardVariant}
              onAddToCart={onAddToCart}
              wished={wished?.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              locale={locale}
              currency={currency}
              linkAs={linkAs}
              labels={cardLabels}
              className="w-[min(16rem,70vw)] shrink-0 snap-start"
            />
          )
        )}
      </div>
    </section>
  )
}

/**
 * "Frequently bought together": the product and its companions with a + between them, a check
 * box per companion, the total of the chosen ones (with an optional bundle discount in percent)
 * and one button that adds them all.
 */
export function FrequentlyBoughtTogether({
  product,
  companions,
  bundleDiscount = 0,
  onAddBundle,
  locale,
  currency,
  labels: custom,
  className,
}: MoneyFormat & {
  product: StorefrontProduct
  companions: StorefrontProduct[]
  /** A percentage taken off when everything is bought together. */
  bundleDiscount?: number
  onAddBundle: (productIds: string[]) => void
  labels?: Partial<ProductCarouselLabels>
  className?: string
}) {
  const labels = { ...PRODUCT_CAROUSEL_LABELS, ...custom }
  const [chosen, setChosen] = React.useState(() => companions.map((c) => c.id))
  const all = [product, ...companions.filter((c) => chosen.includes(c.id))]
  const sum = all.reduce((s, p) => s + p.price, 0)
  const full = all.length === companions.length + 1
  const saving = full ? Math.round((sum * bundleDiscount) / 100) : 0
  const money = (c: number) => formatMoney(c, { locale, currency })
  return (
    <section
      data-slot="frequently-bought-together"
      className={cn("flex flex-col gap-4 rounded-xl border p-4", className)}
    >
      <h2 className="font-semibold">{labels.bundleTitle}</h2>
      <div className="flex flex-wrap items-center gap-2">
        {[product, ...companions].map((p, i) => (
          <React.Fragment key={p.id}>
            {i > 0 && (
              <PlusIcon aria-hidden className="size-4 text-muted-foreground" />
            )}
            <div
              className={cn(
                "size-20 overflow-hidden rounded-lg bg-muted transition",
                i > 0 && !chosen.includes(p.id) && "opacity-30"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.images[0]}
                alt={p.name}
                className="size-full object-cover"
              />
            </div>
          </React.Fragment>
        ))}
      </div>
      <ul className="flex flex-col gap-2 text-sm">
        {[product, ...companions].map((p, i) => (
          <li key={p.id} className="flex items-center gap-2">
            <Checkbox
              checked={i === 0 || chosen.includes(p.id)}
              disabled={i === 0}
              aria-label={p.name}
              onCheckedChange={(on) =>
                setChosen((c) =>
                  on ? [...c, p.id] : c.filter((x) => x !== p.id)
                )
              }
            />
            <span className="flex-1">
              {i === 0 && (
                <span className="font-medium">{labels.thisItem}: </span>
              )}
              {p.name}
            </span>
            <span className="tabular-nums">{money(p.price)}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-end justify-between gap-3 border-t pt-3">
        <div>
          <p className="text-sm text-muted-foreground">
            {labels.bundleTotal.replace("{count}", String(all.length))}
          </p>
          <p className="text-lg font-semibold tabular-nums">
            {money(sum - saving)}{" "}
            {saving > 0 && (
              <s className="text-sm font-normal text-muted-foreground">
                {money(sum)}
              </s>
            )}
          </p>
          {bundleDiscount > 0 && (
            <p
              className={cn(
                "text-xs",
                full ? "text-success" : "text-muted-foreground"
              )}
            >
              {labels.bundleSaving.replace(
                "{amount}",
                money(
                  Math.round(
                    ([product, ...companions].reduce((s, p) => s + p.price, 0) *
                      bundleDiscount) /
                      100
                  )
                )
              )}
            </p>
          )}
        </div>
        <Button onClick={() => onAddBundle(all.map((p) => p.id))}>
          {labels.addBundle.replace("{count}", String(all.length))}
        </Button>
      </div>
    </section>
  )
}
