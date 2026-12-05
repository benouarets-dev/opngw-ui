"use client"

import {
  SectionGallery,
  type SectionGalleryProps,
} from "@/components/opngw/section-gallery"
import { sample } from "@/examples/sections"

/** The gallery section, grid variant. */
export default function SectionGalleryDemo() {
  return <SectionGallery {...sample<SectionGalleryProps>("gallery", "grid")} />
}
