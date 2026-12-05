"use client"

import {
  SectionTestimonials,
  type SectionTestimonialsProps,
} from "@/components/opngw/section-testimonials"
import { sample } from "@/examples/sections"

/** The testimonials section, wall of love variant. */
export default function SectionTestimonialsWall() {
  return (
    <SectionTestimonials
      {...sample<SectionTestimonialsProps>("testimonials", "wall")}
    />
  )
}
