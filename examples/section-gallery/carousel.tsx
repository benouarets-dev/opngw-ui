"use client"

import {
  SectionGallery,
  type SectionGalleryProps,
} from "@/components/opngw/section-gallery"
import { sample } from "@/examples/sections"

/** The gallery section, carousel variant. */
export default function SectionGalleryCarousel() {
  return (
    <SectionGallery {...sample<SectionGalleryProps>("gallery", "carousel")} />
  )
}
