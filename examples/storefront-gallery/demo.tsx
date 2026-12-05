"use client"

import { StorefrontGallery } from "@/components/opngw/storefront-gallery"
import { img } from "@/examples/commerce"

/** Thumbnails below the image; hover zooms, a click opens full screen with arrow keys. */
export default function StorefrontGalleryDemo() {
  return (
    <StorefrontGallery
      className="w-full max-w-md"
      media={[
        { src: img("linen-shirt"), alt: "Linen shirt in sand, front" },
        { src: img("linen-shirt-2"), alt: "Linen shirt, detail" },
        { src: img("linen-shirt-3"), alt: "Linen shirt, back" },
        {
          type: "video",
          src: "/examples/commerce/linen-shirt.mp4",
          poster: img("linen-shirt-2"),
          alt: "Linen shirt on a model",
        },
      ]}
    />
  )
}
