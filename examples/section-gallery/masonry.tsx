"use client"

import {
  SectionGallery,
  type SectionGalleryProps,
} from "@/components/opngw/section-gallery"
import { sample } from "@/examples/sections"

/** The gallery section, masonry variant. */
export default function SectionGalleryMasonry() {
  return (
    <SectionGallery {...sample<SectionGalleryProps>("gallery", "masonry")} />
  )
}
