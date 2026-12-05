"use client"

import {
  SectionTestimonials,
  type SectionTestimonialsProps,
} from "@/components/opngw/section-testimonials"
import { sample } from "@/examples/sections"

/** The testimonials section, carousel variant. */
export default function SectionTestimonialsCarousel() {
  return (
    <SectionTestimonials
      {...sample<SectionTestimonialsProps>("testimonials", "carousel")}
    />
  )
}
