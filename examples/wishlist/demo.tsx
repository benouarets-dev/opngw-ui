"use client"

import * as React from "react"

import { Wishlist, type WishlistItem } from "@/components/opngw/wishlist"
import { CURRENCY, LOCALE } from "@/examples/storefront"
import { img } from "@/examples/commerce"

const ITEMS: WishlistItem[] = [
  {
    id: "p7",
    name: "Rain jacket",
    href: "#",
    image: img("rain-jacket"),
    price: 18900,
    variant: "Rust / M",
  },
  {
    id: "p6",
    name: "Trail sneaker",
    href: "#",
    image: img("trail-sneaker"),
    price: 12900,
    savedPrice: 14900,
    variant: "42",
  },
  {
    id: "p4",
    name: "Stoneware mug",
    href: "#",
    image: img("ceramic-mug"),
    price: 2400,
    soldOut: true,
  },
  {
    id: "p11",
    name: "Desk lamp",
    href: "#",
    image: img("desk-lamp"),
    price: 8900,
  },
]

/** Saved products as cards: price drops, sold out, Move to cart, Add all and Share. */
export default function WishlistDemo() {
  const [items, setItems] = React.useState(ITEMS)
  const drop = (id: string) =>
    setItems((list) => list.filter((i) => i.id !== id))
  return (
    <Wishlist
      className="w-full"
      items={items}
      onRemove={drop}
      onMoveToCart={drop}
      onAddAll={() => setItems((list) => list.filter((i) => i.soldOut))}
      shareUrl="https://northwind.example/wishlist/av3ry"
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
