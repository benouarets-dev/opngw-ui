"use client"

import * as React from "react"
import { RotateCcwIcon, ShieldCheckIcon, TruckIcon } from "lucide-react"

import {
  FrequentlyBoughtTogether,
  ProductCarousel,
} from "@/components/opngw/product-carousel"
import {
  ProductReviews,
  type ProductReview,
} from "@/components/opngw/product-reviews"
import { QuantityStepper } from "@/components/opngw/quantity-stepper"
import { SizeGuide } from "@/components/opngw/size-guide"
import { StorefrontGallery } from "@/components/opngw/storefront-gallery"
import {
  ProductPrice,
  RatingStars,
} from "@/components/opngw/storefront-product-card"
import { findVariant, VariantPicker } from "@/components/opngw/variant-picker"
import { WishlistButton } from "@/components/opngw/wishlist"
import { Button } from "@/components/ui/button"
import { img } from "@/examples/commerce"
import {
  CURRENCY,
  LOCALE,
  MEASURE_TIPS,
  REVIEWS,
  SHIRT_OPTIONS,
  SHIRT_VARIANTS,
  SIZE_CHART,
  STORE_PRODUCTS,
  StoreShell,
  storeProduct,
  useDemoCart,
} from "@/examples/storefront"

const MEDIA_BY_COLOUR: Record<string, number> = { Sand: 0, Navy: 1, White: 2 }

/**
 * A product page: gallery with zoom and video, rating, sale price, colour swatches (switching the
 * image) and sizes with stock state and the size guide, quantity, Add to cart (opens the cart
 * drawer), wishlist, delivery notes, details, frequently bought together, reviews with a write
 * form and a "You may also like" carousel.
 */
export default function StoreProductBlock() {
  const cart = useDemoCart([])
  const [open, setOpen] = React.useState(false)
  const [selected, setSelected] = React.useState<Record<string, string>>({
    Colour: "Sand",
  })
  const [media, setMedia] = React.useState(0)
  const [qty, setQty] = React.useState(1)
  const [wished, setWished] = React.useState(false)
  const [reviews, setReviews] = React.useState<ProductReview[]>(REVIEWS)
  const [hint, setHint] = React.useState(false)
  const product = storeProduct("p1")
  const variant = findVariant(SHIRT_VARIANTS, selected)
  const stock = variant?.stock ?? undefined
  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
  return (
    <StoreShell
      current="shop"
      cart={cart}
      cartOpen={open}
      onCartOpenChange={setOpen}
    >
      <nav
        aria-label="Breadcrumb"
        className="mb-6 text-sm text-muted-foreground"
      >
        Home / Apparel / <span className="text-foreground">{product.name}</span>
      </nav>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <StorefrontGallery
          layout="thumbnails-side"
          index={media}
          onIndexChange={setMedia}
          media={[
            { src: img("linen-shirt"), alt: "Linen shirt in sand" },
            { src: img("linen-shirt-2"), alt: "Linen shirt in navy" },
            { src: img("linen-shirt-3"), alt: "Linen shirt in white" },
            {
              type: "video",
              src: "/examples/commerce/linen-shirt.mp4",
              poster: img("linen-shirt-2"),
              alt: "Linen shirt, video",
            },
          ]}
        />
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-xs tracking-wide text-muted-foreground uppercase">
              {product.vendor}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight">
              {product.name}
            </h1>
            <a href="#reviews" className="self-start">
              <RatingStars
                rating={avg}
                count={reviews.length}
                size="default"
                locale={LOCALE}
              />
            </a>
            <ProductPrice
              price={product.price}
              compareAt={product.compareAt}
              size="lg"
              locale={LOCALE}
              currency={CURRENCY}
            />
            <p className="text-xs text-muted-foreground">
              Taxes included. Shipping calculated at checkout.
            </p>
          </div>
          <VariantPicker
            options={SHIRT_OPTIONS.map((o) =>
              o.name === "Size"
                ? {
                    ...o,
                    aside: (
                      <SizeGuide
                        chart={SIZE_CHART}
                        tips={MEASURE_TIPS}
                        highlight={selected.Size}
                      />
                    ),
                  }
                : o
            )}
            variants={SHIRT_VARIANTS}
            selected={selected}
            onSelectedChange={(next) => {
              setSelected(next)
              setHint(false)
              if (next.Colour !== selected.Colour)
                setMedia(MEDIA_BY_COLOUR[next.Colour!] ?? 0)
            }}
          />
          <div className="flex flex-wrap items-start gap-3">
            <QuantityStepper
              value={qty}
              onValueChange={setQty}
              max={stock && stock > 0 ? stock : undefined}
              size="lg"
            />
            <Button
              size="lg"
              className="h-11 min-w-48 flex-1"
              disabled={
                variant !== undefined &&
                (variant.stock === 0 || variant.available === false)
              }
              onClick={() => {
                if (!variant) return setHint(true)
                cart.add(
                  product.id,
                  `${selected.Colour} / ${selected.Size}`,
                  qty
                )
                setOpen(true)
              }}
            >
              {variant && (variant.stock === 0 || variant.available === false)
                ? "Sold out"
                : "Add to cart"}
            </Button>
            <WishlistButton
              variant="inline"
              wished={wished}
              onToggle={() => setWished((w) => !w)}
              className="h-11"
            />
          </div>
          {hint && (
            <p role="alert" className="-mt-3 text-sm text-destructive">
              Choose a size first.
            </p>
          )}
          <ul className="grid gap-3 rounded-xl border p-4 text-sm sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <TruckIcon aria-hidden className="size-4 text-muted-foreground" />{" "}
              Free over $150
            </li>
            <li className="flex items-center gap-2">
              <RotateCcwIcon
                aria-hidden
                className="size-4 text-muted-foreground"
              />{" "}
              30-day returns
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheckIcon
                aria-hidden
                className="size-4 text-muted-foreground"
              />{" "}
              2-year warranty
            </li>
          </ul>
          <div className="flex flex-col divide-y border-y text-sm">
            {[
              ["Description", product.description],
              [
                "Materials & care",
                "100% European linen. Machine wash cold, line dry, iron while damp.",
              ],
              [
                "Shipping & returns",
                "Ships within 1–2 business days. Free returns within 30 days.",
              ],
            ].map(([title, body], i) => (
              <details key={title} open={i === 0} className="group/acc py-3">
                <summary className="cursor-pointer list-none font-medium [&::-webkit-details-marker]:hidden">
                  {title}
                </summary>
                <p className="pt-2 text-muted-foreground">{body}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
      <FrequentlyBoughtTogether
        className="mt-12"
        product={product}
        companions={[storeProduct("p8"), storeProduct("p3")]}
        bundleDiscount={10}
        onAddBundle={(ids) => {
          ids.forEach((id) => cart.add(id))
          setOpen(true)
        }}
        locale={LOCALE}
        currency={CURRENCY}
      />
      <div id="reviews" className="mt-16 scroll-mt-20">
        <ProductReviews
          reviews={reviews}
          onVote={() => undefined}
          onSubmitReview={(d) =>
            setReviews((r) => [
              {
                id: `new-${r.length}`,
                author: d.name,
                rating: d.rating,
                title: d.title,
                body: d.body,
                date: "2026-11-30",
              },
              ...r,
            ])
          }
          locale={LOCALE}
        />
      </div>
      <ProductCarousel
        className="mt-16"
        title="You may also like"
        products={STORE_PRODUCTS.filter((p) => p.id !== product.id).slice(0, 8)}
        cardVariant="quick-add"
        onAddToCart={(id, size) => {
          cart.add(id, size)
          setOpen(true)
        }}
        locale={LOCALE}
        currency={CURRENCY}
      />
    </StoreShell>
  )
}
