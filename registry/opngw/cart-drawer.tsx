"use client"

import * as React from "react"
import { ShoppingBagIcon, TruckIcon } from "lucide-react"

import {
  formatMoney,
  type MoneyFormat,
  pluralLabel,
} from "@/components/opngw/commerce-format"
import { QuantityStepper } from "@/components/opngw/quantity-stepper"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

/** A line of a storefront cart; money in cents. */
export interface StorefrontCartLine {
  id: string
  productId: string
  name: string
  href?: string
  image?: string
  /** e.g. "Navy / M". */
  variant?: string
  /** Price of one unit. */
  price: number
  compareAt?: number
  quantity: number
  /** The most that can be ordered (stock). */
  max?: number
}

/** The texts of the cart drawer; `{count}` and `{amount}` are filled in. */
export interface CartDrawerLabels {
  open: string
  /** `open` when the count is singular. */
  openOne?: string
  title: string
  count: string
  /** `count` when the count is singular. */
  countOne?: string
  remove: string
  subtotal: string
  taxNote: string
  checkout: string
  viewCart: string
  continueShopping: string
  emptyTitle: string
  emptyDescription: string
  freeShippingRemaining: string
  freeShippingReached: string
  note: string
  notePlaceholder: string
  youMayLike: string
}

export const CART_DRAWER_LABELS: CartDrawerLabels = {
  open: "Open cart, {count} items",
  openOne: "Open cart, {count} item",
  title: "Your cart",
  count: "{count} items",
  countOne: "{count} item",
  remove: "Remove",
  subtotal: "Subtotal",
  taxNote: "Taxes and shipping calculated at checkout.",
  checkout: "Check out",
  viewCart: "View cart",
  continueShopping: "Continue shopping",
  emptyTitle: "Your cart is empty",
  emptyDescription: "Find something you love in the shop.",
  freeShippingRemaining: "You're {amount} away from free shipping",
  freeShippingReached: "You've unlocked free shipping",
  note: "Order note",
  notePlaceholder: "Gift message or delivery instructions",
  youMayLike: "You may also like",
}

/** The sum of the lines in cents. */
export const cartSubtotal = (lines: StorefrontCartLine[]) =>
  lines.reduce((sum, l) => sum + l.price * l.quantity, 0)

/**
 * A progress bar towards free shipping: "You're $12.00 away from free shipping" until the
 * subtotal reaches `threshold`, then a success line.
 */
export function FreeShippingProgress({
  subtotal,
  threshold,
  locale,
  currency,
  labels: custom,
  className,
}: MoneyFormat & {
  subtotal: number
  threshold: number
  labels?: Partial<CartDrawerLabels>
  className?: string
}) {
  const labels = { ...CART_DRAWER_LABELS, ...custom }
  const reached = subtotal >= threshold
  const pct = Math.min(100, Math.round((subtotal / threshold) * 100))
  const text = reached
    ? labels.freeShippingReached
    : labels.freeShippingRemaining.replace(
        "{amount}",
        formatMoney(threshold - subtotal, { locale, currency })
      )
  return (
    <div
      data-slot="free-shipping-progress"
      className={cn("flex flex-col gap-2", className)}
    >
      <p aria-live="polite" className="flex items-center gap-2 text-sm">
        <TruckIcon
          aria-hidden
          className={cn(
            "size-4",
            reached ? "text-success" : "text-muted-foreground"
          )}
        />
        {text}
      </p>
      <div
        role="progressbar"
        aria-label={text}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            reached ? "bg-success" : "bg-primary"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

/** The lines of the drawer and mini cart: image, name, variant, price and a stepper. */
export function StorefrontCartLines({
  lines,
  onQuantityChange,
  onRemove,
  compact = false,
  locale,
  currency,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: MoneyFormat & {
  lines: StorefrontCartLine[]
  onQuantityChange: (lineId: string, quantity: number) => void
  onRemove: (lineId: string) => void
  /** Smaller rows for the mini cart. */
  compact?: boolean
  linkAs?: React.ElementType
  labels?: Partial<CartDrawerLabels>
  className?: string
}) {
  const labels = { ...CART_DRAWER_LABELS, ...custom }
  const money = (c: number) => formatMoney(c, { locale, currency })
  return (
    <ul data-slot="storefront-cart-lines" className={cn("divide-y", className)}>
      {lines.map((line) => (
        <li
          key={line.id}
          className={cn("flex gap-3", compact ? "py-3" : "py-4")}
        >
          <div
            className={cn(
              "shrink-0 overflow-hidden rounded-lg bg-muted",
              compact ? "size-14" : "size-20"
            )}
          >
            {line.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={line.image} alt="" className="size-full object-cover" />
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                {line.href ? (
                  <LinkAs
                    href={line.href}
                    className="line-clamp-2 text-sm font-medium hover:underline"
                  >
                    {line.name}
                  </LinkAs>
                ) : (
                  <p className="line-clamp-2 text-sm font-medium">
                    {line.name}
                  </p>
                )}
                {line.variant && (
                  <p className="text-xs text-muted-foreground">
                    {line.variant}
                  </p>
                )}
              </div>
              <div className="text-right text-sm tabular-nums">
                <p className="font-medium">
                  {money(line.price * line.quantity)}
                </p>
                {line.compareAt !== undefined &&
                  line.compareAt > line.price && (
                    <s className="text-xs text-muted-foreground">
                      {money(line.compareAt * line.quantity)}
                    </s>
                  )}
              </div>
            </div>
            <div className="mt-auto flex items-center justify-between gap-2">
              <QuantityStepper
                value={line.quantity}
                min={1}
                max={line.max}
                size="sm"
                removable
                onRemove={() => onRemove(line.id)}
                onValueChange={(q) => onQuantityChange(line.id, q)}
                labels={{ remove: `${labels.remove}: ${line.name}` }}
              />
              {!compact && (
                <Button
                  variant="link"
                  size="sm"
                  className="h-auto px-0 text-muted-foreground"
                  onClick={() => onRemove(line.id)}
                >
                  {labels.remove}
                </Button>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** The bag button of a storefront header with the item count. */
export function CartButton({
  count,
  labels: custom,
  className,
  ...props
}: React.ComponentProps<typeof Button> & {
  count: number
  labels?: Partial<CartDrawerLabels>
}) {
  const labels = { ...CART_DRAWER_LABELS, ...custom }
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={pluralLabel(count, labels.open, labels.openOne).replace(
        "{count}",
        String(count)
      )}
      className={cn("relative", className)}
      {...props}
    >
      <ShoppingBagIcon />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground tabular-nums">
          {count}
        </span>
      )}
    </Button>
  )
}

interface CartPanelProps extends MoneyFormat {
  lines: StorefrontCartLine[]
  onQuantityChange: (lineId: string, quantity: number) => void
  onRemove: (lineId: string) => void
  onCheckout: () => void
  /** Shows the free shipping progress bar. */
  freeShippingThreshold?: number
  /** Products under the lines, e.g. a compact ProductCarousel. */
  upsell?: React.ReactNode
  /** Shows an order note field. */
  note?: string
  onNoteChange?: (note: string) => void
  /** Extra summary rows (discounts, gift cards), already formatted. */
  rows?: { label: React.ReactNode; value: React.ReactNode }[]
  onViewCart?: () => void
  linkAs?: React.ElementType
  labels?: Partial<CartDrawerLabels>
}

/**
 * The cart as a slide-over drawer (`side="right"`, or `bottom` on phones): the free-shipping
 * progress, the lines with quantity steppers, an optional upsell row and order note, then the
 * subtotal and the Check out button. Controlled by `open`/`onOpenChange`; open it from a
 * `CartButton` or after Add to cart.
 */
export function CartDrawer({
  open,
  onOpenChange,
  side = "right",
  ...panel
}: CartPanelProps & {
  open: boolean
  onOpenChange: (open: boolean) => void
  side?: "right" | "bottom"
}) {
  const labels = { ...CART_DRAWER_LABELS, ...panel.labels }
  const count = panel.lines.reduce((n, l) => n + l.quantity, 0)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={side}
        className={cn(
          "gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md",
          side === "bottom" && "max-h-[85svh] rounded-t-2xl"
        )}
      >
        <SheetHeader className="border-b">
          <SheetTitle>{labels.title}</SheetTitle>
          <SheetDescription>
            {pluralLabel(
              count,
              labels.count,
              labels.countOne,
              panel.locale
            ).replace("{count}", String(count))}
          </SheetDescription>
        </SheetHeader>
        <CartPanelBody {...panel} onContinue={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  )
}

/**
 * A mini cart under the header's bag button (a popover): the free-shipping bar, compact lines,
 * the subtotal, View cart and Check out.
 */
export function MiniCart({
  open,
  onOpenChange,
  ...panel
}: CartPanelProps & {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const count = panel.lines.reduce((n, l) => n + l.quantity, 0)
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        render={<CartButton count={count} labels={panel.labels} />}
      />
      <PopoverContent
        align="end"
        className="w-[min(24rem,calc(100vw-2rem))] gap-0 p-0"
      >
        <CartPanelBody {...panel} compact />
      </PopoverContent>
    </Popover>
  )
}

function CartPanelBody({
  lines,
  onQuantityChange,
  onRemove,
  onCheckout,
  freeShippingThreshold,
  upsell,
  note,
  onNoteChange,
  rows = [],
  onViewCart,
  onContinue,
  compact = false,
  locale,
  currency,
  linkAs,
  labels: custom,
}: CartPanelProps & { compact?: boolean; onContinue?: () => void }) {
  const labels = { ...CART_DRAWER_LABELS, ...custom }
  const subtotal = cartSubtotal(lines)
  const noteId = React.useId()
  if (lines.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
        <ShoppingBagIcon
          aria-hidden
          className="size-10 text-muted-foreground"
        />
        <p className="font-medium">{labels.emptyTitle}</p>
        <p className="text-sm text-muted-foreground">
          {labels.emptyDescription}
        </p>
        {onContinue && (
          <Button variant="outline" onClick={onContinue}>
            {labels.continueShopping}
          </Button>
        )}
      </div>
    )
  }
  return (
    <>
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-y-auto",
          compact ? "max-h-80 px-3" : "px-4"
        )}
      >
        {freeShippingThreshold !== undefined && (
          <FreeShippingProgress
            subtotal={subtotal}
            threshold={freeShippingThreshold}
            locale={locale}
            currency={currency}
            labels={labels}
            className="border-b py-3"
          />
        )}
        <StorefrontCartLines
          lines={lines}
          onQuantityChange={onQuantityChange}
          onRemove={onRemove}
          compact={compact}
          locale={locale}
          currency={currency}
          linkAs={linkAs}
          labels={labels}
        />
        {upsell && !compact && (
          <div className="border-t py-4">
            <p className="mb-3 text-sm font-medium">{labels.youMayLike}</p>
            {upsell}
          </div>
        )}
        {onNoteChange && !compact && (
          <div className="flex flex-col gap-1.5 border-t py-4">
            <label htmlFor={noteId} className="text-sm font-medium">
              {labels.note}
            </label>
            <textarea
              id={noteId}
              value={note ?? ""}
              onChange={(e) => onNoteChange(e.target.value)}
              placeholder={labels.notePlaceholder}
              rows={2}
              className="resize-none rounded-lg border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            />
          </div>
        )}
      </div>
      <SheetFooterOrDiv compact={compact}>
        <dl className="flex flex-col gap-1 text-sm">
          {rows.map((r, i) => (
            <div key={i} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{r.label}</dt>
              <dd className="tabular-nums">{r.value}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 text-base font-semibold">
            <dt>{labels.subtotal}</dt>
            <dd className="tabular-nums">
              {formatMoney(subtotal, { locale, currency })}
            </dd>
          </div>
        </dl>
        <p className="text-xs text-muted-foreground">{labels.taxNote}</p>
        <div
          className={cn("grid gap-2", onViewCart && compact && "grid-cols-2")}
        >
          {onViewCart && (
            <Button variant="outline" size="lg" onClick={onViewCart}>
              {labels.viewCart}
            </Button>
          )}
          <Button size="lg" onClick={onCheckout}>
            {labels.checkout}
          </Button>
        </div>
      </SheetFooterOrDiv>
    </>
  )
}

function SheetFooterOrDiv({
  compact,
  children,
}: {
  compact: boolean
  children: React.ReactNode
}) {
  return compact ? (
    <div className="flex flex-col gap-2 border-t p-3">{children}</div>
  ) : (
    <SheetFooter className="gap-2 border-t">{children}</SheetFooter>
  )
}
