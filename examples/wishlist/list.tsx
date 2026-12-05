"use client"

import * as React from "react"

import { Wishlist, WishlistButton } from "@/components/opngw/wishlist"
import { img } from "@/examples/commerce"

/** The list layout and the heart button in both variants. */
export default function WishlistList() {
  const [wished, setWished] = React.useState(false)
  const [items, setItems] = React.useState([
    {
      id: "a",
      name: "Linen shirt",
      href: "#",
      image: img("linen-shirt"),
      price: 6800,
      variant: "Navy / L",
    },
    {
      id: "b",
      name: "Canvas tote",
      href: "#",
      image: img("canvas-tote"),
      price: 2900,
    },
  ])
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex items-center gap-3">
        <WishlistButton wished={wished} onToggle={() => setWished((w) => !w)} />
        <WishlistButton
          variant="inline"
          wished={wished}
          onToggle={() => setWished((w) => !w)}
        />
      </div>
      <Wishlist
        layout="list"
        items={items}
        onRemove={(id) => setItems((l) => l.filter((i) => i.id !== id))}
        onMoveToCart={() => undefined}
      />
    </div>
  )
}
