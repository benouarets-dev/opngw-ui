"use client"

import { MinusIcon, PlusIcon, ShoppingBagIcon, Trash2Icon } from "lucide-react"

import { type Action, ActionForm } from "@/components/opngw/action-form"
import { EmptyState } from "@/components/opngw/empty-state"
import { ProductImage } from "@/components/opngw/product-grid"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

/** One line of a cart; amounts come formatted. */
export interface CartLine {
  productId: string
  name: string
  href?: string
  imageUrl?: string
  /** Price of one item. */
  unitPrice: string
  quantity: number
  /** Price of the line. */
  total: string
  /** Most items that can be ordered (the stock). */
  max?: number
}

/** The texts of the cart. */
export interface CartLabels {
  title: string
  remove: string
  increase: string
  decrease: string
  each: string
  emptyTitle: string
  emptyDescription: string
  subtotal: string
  shipping: string
  total: string
  checkout: string
  continueShopping: string
}

export const CART_LABELS: CartLabels = {
  title: "Cart",
  remove: "Remove",
  increase: "One more",
  decrease: "One less",
  each: "each",
  emptyTitle: "Your cart is empty",
  emptyDescription: "Add products from the catalogue.",
  subtotal: "Subtotal",
  shipping: "Shipping",
  total: "Total",
  checkout: "Check out",
  continueShopping: "Continue shopping",
}

/**
 * The lines of a cart: image, name, unit price, a quantity stepper and the line's total. The
 * stepper submits `productId` and the new `quantity` to `setQuantity`; 0 removes the line.
 */
export function CartLines({
  lines,
  setQuantity,
  labels: custom,
  linkAs: LinkAs = "a",
  empty,
  className,
}: {
  lines: CartLine[]
  setQuantity: Action
  labels?: Partial<CartLabels>
  linkAs?: React.ElementType
  /** Replaces the empty state. */
  empty?: React.ReactNode
  className?: string
}) {
  const labels = { ...CART_LABELS, ...custom }
  if (lines.length === 0) {
    return (
      empty ?? (
        <EmptyState
          icon={ShoppingBagIcon}
          title={labels.emptyTitle}
          description={labels.emptyDescription}
        />
      )
    )
  }
  const step = (
    line: CartLine,
    quantity: number,
    children: React.ReactNode,
    submit: string
  ) => (
    <ActionForm
      action={setQuantity}
      submit={submit}
      icon={children}
      success={false}
      variant={quantity === 0 ? "destructive" : "ghost"}
    >
      <input type="hidden" name="productId" value={line.productId} />
      <input type="hidden" name="quantity" value={quantity} />
    </ActionForm>
  )
  return (
    <ul data-slot="cart-lines" className={cn("divide-y", className)}>
      {lines.map((line) => (
        <li key={line.productId} className="flex gap-4 py-4 first:pt-0">
          <ProductImage
            src={line.imageUrl}
            alt={line.name}
            className="size-20 shrink-0"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-start justify-between gap-3">
              {line.href ? (
                <LinkAs
                  href={line.href}
                  className="line-clamp-2 font-medium hover:underline"
                >
                  {line.name}
                </LinkAs>
              ) : (
                <span className="line-clamp-2 font-medium">{line.name}</span>
              )}
              <span className="font-medium tabular-nums">{line.total}</span>
            </div>
            <span className="text-sm text-muted-foreground tabular-nums">
              {line.unitPrice} {labels.each}
            </span>
            <div className="mt-auto flex items-center gap-1">
              <div className="flex items-center rounded-lg border">
                {step(line, line.quantity - 1, <MinusIcon />, labels.decrease)}
                <span
                  aria-live="polite"
                  className="w-8 text-center text-sm tabular-nums"
                >
                  {line.quantity}
                </span>
                {line.max !== undefined && line.quantity >= line.max ? (
                  <Button variant="ghost" size="icon-sm" disabled>
                    <PlusIcon />
                    <span className="sr-only">{labels.increase}</span>
                  </Button>
                ) : (
                  step(line, line.quantity + 1, <PlusIcon />, labels.increase)
                )}
              </div>
              {step(line, 0, <Trash2Icon />, labels.remove)}
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

/**
 * The totals of a cart or an order in a card: subtotal, shipping and other rows, the total, and
 * the main action (a checkout link or a submit button) in the footer.
 */
export function CartSummary({
  subtotal,
  shipping,
  rows = [],
  total,
  action,
  labels: custom,
  className,
}: {
  subtotal: string
  shipping?: string
  /** Further rows (discount, taxes). */
  rows?: { label: React.ReactNode; value: React.ReactNode }[]
  total: string
  /** The footer: `<Button render={<Link href="/checkout" />}>`. */
  action?: React.ReactNode
  labels?: Partial<CartLabels>
  className?: string
}) {
  const labels = { ...CART_LABELS, ...custom }
  const row = (label: React.ReactNode, value: React.ReactNode, key: string) => (
    <div key={key} className="flex items-center justify-between gap-4 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )
  return (
    <Card data-slot="cart-summary" className={className}>
      <CardHeader>
        <CardTitle>{labels.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-2">
          {row(labels.subtotal, subtotal, "subtotal")}
          {shipping !== undefined && row(labels.shipping, shipping, "shipping")}
          {rows.map((r, i) => row(r.label, r.value, `row-${i}`))}
          <Separator className="my-1" />
          <div className="flex items-center justify-between gap-4">
            <dt className="font-medium">{labels.total}</dt>
            <dd className="text-lg font-semibold tabular-nums">{total}</dd>
          </div>
        </dl>
      </CardContent>
      {action && (
        <CardFooter className="flex-col items-stretch gap-2 [&_a]:w-full [&_button]:w-full">
          {action}
        </CardFooter>
      )}
    </Card>
  )
}
