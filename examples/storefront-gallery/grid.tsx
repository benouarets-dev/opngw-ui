"use client"

import { StorefrontGallery } from "@/components/opngw/storefront-gallery"
import { img } from "@/examples/commerce"

/** All media in a two-column grid (the first spans both columns for an odd count). */
export default function GridGallery() {
  return (
    <StorefrontGallery
      layout="grid"
      className="w-full max-w-lg"
      media={[
        { src: img("canvas-tote"), alt: "Canvas tote" },
        { src: img("canvas-tote-2"), alt: "Canvas tote, inside" },
        { src: img("canvas-tote-3"), alt: "Canvas tote, carried" },
      ]}
    />
  )
}
