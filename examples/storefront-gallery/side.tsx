"use client"

import { StorefrontGallery } from "@/components/opngw/storefront-gallery"
import { img } from "@/examples/commerce"

/** Thumbnails beside the image, as on wide product pages. */
export default function SideThumbnails() {
  return (
    <StorefrontGallery
      layout="thumbnails-side"
      className="w-full max-w-lg"
      media={[
        { src: img("wool-beanie"), alt: "Merino beanie in slate" },
        { src: img("wool-beanie-2"), alt: "Merino beanie, close-up" },
        { src: img("wool-beanie-3"), alt: "Merino beanie, folded" },
      ]}
    />
  )
}
