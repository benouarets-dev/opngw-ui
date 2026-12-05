"use client"

import * as React from "react"

import { StorefrontGallery } from "@/components/opngw/storefront-gallery"
import { img } from "@/examples/commerce"

/** A swipeable carousel with dots, the phone layout; the index is controlled. */
export default function CarouselGallery() {
  const [index, setIndex] = React.useState(0)
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <StorefrontGallery
        layout="carousel"
        index={index}
        onIndexChange={setIndex}
        media={[
          { src: img("ceramic-mug"), alt: "Stoneware mug in sage" },
          { src: img("ceramic-mug-2"), alt: "Stoneware mug, side" },
          { src: img("ceramic-mug-3"), alt: "Stoneware mug, top" },
        ]}
      />
      <p className="text-center text-xs text-muted-foreground">
        Showing image {index + 1}
      </p>
    </div>
  )
}
