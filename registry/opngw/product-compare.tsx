"use client"

import * as React from "react"
import { CheckIcon, MinusIcon, XIcon } from "lucide-react"

import {
  formatMoney,
  type MoneyFormat,
} from "@/components/opngw/commerce-format"
import {
  RatingStars,
  type StorefrontProduct,
} from "@/components/opngw/storefront-product-card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** A row of the comparison: an attribute and its value per product id. */
export interface CompareAttribute {
  name: string
  /** Optional section heading the attribute belongs to (Dimensions, Materials). */
  group?: string
  /** product id → value; `true`/`false` render a check or a dash. */
  values: Record<string, React.ReactNode | boolean>
}

/** The texts of the comparison; `{count}` and `{max}` are filled in. */
export interface ProductCompareLabels {
  title: string
  differencesOnly: string
  price: string
  rating: string
  remove: string
  addToCart: string
  soldOut: string
  yes: string
  no: string
  compare: string
  clear: string
  tray: string
  slot: string
}

export const PRODUCT_COMPARE_LABELS: ProductCompareLabels = {
  title: "Compare products",
  differencesOnly: "Only show differences",
  price: "Price",
  rating: "Rating",
  remove: "Remove",
  addToCart: "Add to cart",
  soldOut: "Sold out",
  yes: "Yes",
  no: "No",
  compare: "Compare ({count})",
  clear: "Clear",
  tray: "Products to compare, {count} of {max}",
  slot: "Add a product",
}

const same = (values: unknown[]) =>
  values.every((v) => String(v) === String(values[0]))

/**
 * A side-by-side comparison of products: image, name, price and rating in sticky columns, then
 * attribute rows grouped by section, with a toggle that hides rows where all products agree.
 * Booleans render as a check or a dash. Each column has Add to cart and remove. Scrolls
 * sideways on phones with the attribute names pinned.
 */
export function ProductCompare({
  products,
  attributes,
  onRemove,
  onAddToCart,
  locale,
  currency,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: MoneyFormat & {
  products: StorefrontProduct[]
  attributes: CompareAttribute[]
  onRemove?: (productId: string) => void
  onAddToCart?: (productId: string) => void
  linkAs?: React.ElementType
  labels?: Partial<ProductCompareLabels>
  className?: string
}) {
  const labels = { ...PRODUCT_COMPARE_LABELS, ...custom }
  const [diffOnly, setDiffOnly] = React.useState(false)
  const id = React.useId()
  const rows = attributes.filter(
    (a) => !diffOnly || !same(products.map((p) => a.values[p.id]))
  )
  const cell = (v: React.ReactNode | boolean) =>
    v === true ? (
      <CheckIcon
        aria-label={labels.yes}
        className="mx-auto size-4 text-success"
      />
    ) : v === false || v === undefined || v === null ? (
      <MinusIcon
        aria-label={labels.no}
        className="mx-auto size-4 text-muted-foreground"
      />
    ) : (
      v
    )
  const pin = "sticky left-0 z-10 bg-background"
  return (
    <section
      data-slot="product-compare"
      className={cn("flex flex-col gap-4", className)}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{labels.title}</h2>
        <label htmlFor={id} className="flex items-center gap-2 text-sm">
          <Switch id={id} checked={diffOnly} onCheckedChange={setDiffOnly} />
          {labels.differencesOnly}
        </label>
      </header>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-max border-collapse text-sm">
          <caption className="sr-only">{labels.title}</caption>
          <thead>
            <tr>
              <td className={cn(pin, "w-36 border-b p-3")} />
              {products.map((p) => (
                <th
                  key={p.id}
                  scope="col"
                  className="w-52 border-b border-l p-3 align-top font-normal"
                >
                  <div className="relative flex flex-col gap-2">
                    {onRemove && (
                      <Button
                        variant="secondary"
                        size="icon-xs"
                        className="absolute top-1 right-1 rounded-full"
                        aria-label={`${labels.remove}: ${p.name}`}
                        onClick={() => onRemove(p.id)}
                      >
                        <XIcon />
                      </Button>
                    )}
                    <div className="aspect-square w-full overflow-hidden rounded-lg bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.images[0]}
                        alt=""
                        className="size-full object-cover"
                      />
                    </div>
                    <LinkAs
                      href={p.href}
                      className="text-left font-medium hover:underline"
                    >
                      {p.name}
                    </LinkAs>
                    {onAddToCart && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={p.soldOut}
                        onClick={() => onAddToCart(p.id)}
                      >
                        {p.soldOut ? labels.soldOut : labels.addToCart}
                      </Button>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <th scope="row" className={cn(pin, "p-3 text-left font-medium")}>
                {labels.price}
              </th>
              {products.map((p) => (
                <td
                  key={p.id}
                  className="border-l p-3 text-center font-semibold tabular-nums"
                >
                  {formatMoney(p.price, { locale, currency })}
                  {p.compareAt && p.compareAt > p.price && (
                    <s className="ml-1 text-xs font-normal text-muted-foreground">
                      {formatMoney(p.compareAt, { locale, currency })}
                    </s>
                  )}
                </td>
              ))}
            </tr>
            <tr className="border-b">
              <th scope="row" className={cn(pin, "p-3 text-left font-medium")}>
                {labels.rating}
              </th>
              {products.map((p) => (
                <td key={p.id} className="border-l p-3 text-center">
                  {p.rating !== undefined && (
                    <RatingStars
                      rating={p.rating}
                      count={p.reviewCount}
                      locale={locale}
                    />
                  )}
                </td>
              ))}
            </tr>
            {rows.map((a, i) => {
              const heading = a.group && a.group !== rows[i - 1]?.group
              const differs = !same(products.map((p) => a.values[p.id]))
              return (
                <React.Fragment key={a.name}>
                  {heading && (
                    <tr className="bg-muted/50">
                      <th
                        scope="rowgroup"
                        colSpan={products.length + 1}
                        className="px-3 py-1.5 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase"
                      >
                        <span className="sticky left-3">{a.group}</span>
                      </th>
                    </tr>
                  )}
                  <tr className="border-b last:border-b-0">
                    <th
                      scope="row"
                      className={cn(
                        pin,
                        "p-3 text-left font-normal text-muted-foreground"
                      )}
                    >
                      {a.name}
                    </th>
                    {products.map((p) => (
                      <td
                        key={p.id}
                        className={cn(
                          "border-l p-3 text-center",
                          differs && "bg-primary/5"
                        )}
                      >
                        {cell(a.values[p.id])}
                      </td>
                    ))}
                  </tr>
                </React.Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/**
 * The compare tray at the bottom of a collection page: up to `max` chosen products as
 * thumbnails with remove buttons, empty slots, Clear and Compare.
 */
export function CompareTray({
  products,
  max = 4,
  onRemove,
  onClear,
  onCompare,
  labels: custom,
  className,
}: {
  products: StorefrontProduct[]
  max?: number
  onRemove: (productId: string) => void
  onClear: () => void
  onCompare: () => void
  labels?: Partial<ProductCompareLabels>
  className?: string
}) {
  const labels = { ...PRODUCT_COMPARE_LABELS, ...custom }
  if (products.length === 0) return null
  return (
    <div
      role="region"
      aria-label={labels.tray
        .replace("{count}", String(products.length))
        .replace("{max}", String(max))}
      data-slot="compare-tray"
      className={cn(
        "flex items-center gap-3 rounded-xl border bg-background/95 p-3 shadow-lg backdrop-blur",
        className
      )}
    >
      <ul className="flex flex-1 gap-2 overflow-x-auto">
        {Array.from({ length: max }, (_, i) => {
          const p = products[i]
          return (
            <li
              key={p?.id ?? `slot-${i}`}
              className="relative size-14 shrink-0"
            >
              {p ? (
                <>
                  <div className="size-full overflow-hidden rounded-lg bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="size-full object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label={`${labels.remove}: ${p.name}`}
                    onClick={() => onRemove(p.id)}
                    className="absolute -top-1.5 -right-1.5 rounded-full border bg-background p-0.5"
                  >
                    <XIcon className="size-3" />
                  </button>
                </>
              ) : (
                <div
                  aria-label={labels.slot}
                  className="size-full rounded-lg border border-dashed"
                />
              )}
            </li>
          )
        })}
      </ul>
      <Button variant="ghost" size="sm" onClick={onClear}>
        {labels.clear}
      </Button>
      <Button size="sm" disabled={products.length < 2} onClick={onCompare}>
        {labels.compare.replace("{count}", String(products.length))}
      </Button>
    </div>
  )
}
