"use client"

import {
  ImageLightbox,
  type LightboxImage,
} from "@/components/opngw/image-lightbox"

const IMAGES: LightboxImage[] = [
  ["dawn", "Mountains at dawn", "First light over the ridge."],
  ["lake", "A lake below the peaks", "The lake is still frozen in December."],
  ["dunes", "Sand dunes at noon", undefined],
  ["forest", "A pine forest at dusk", "Taken from the fire lookout."],
  ["coast", "Cliffs on the coast", "Low tide, late afternoon."],
  ["night", "Hills under the night sky", undefined],
].map(([name, alt, caption]) => ({
  src: `/examples/gallery/${name}.svg`,
  alt: alt as string,
  caption,
  width: 1200,
  height: 900,
}))

/** Click a thumbnail; ← and → turn, + and − or the wheel zoom, Esc closes. */
export default function ImageLightboxDemo() {
  return <ImageLightbox images={IMAGES} className="w-full" />
}
