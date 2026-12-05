"use client"

import {
  SectionGallery,
  type SectionGalleryProps,
} from "@/components/opngw/section-gallery"
import { sample } from "@/examples/sections"

/** The gallery section, lightbox variant. */
export default function SectionGalleryLightbox() {
  return (
    <SectionGallery {...sample<SectionGalleryProps>("gallery", "lightbox")} />
  )
}
