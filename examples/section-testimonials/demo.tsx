"use client"

import {
  SectionTestimonials,
  type SectionTestimonialsProps,
} from "@/components/opngw/section-testimonials"
import { sample } from "@/examples/sections"

/** The testimonials section, grid variant. */
export default function SectionTestimonialsDemo() {
  return (
    <SectionTestimonials
      {...sample<SectionTestimonialsProps>("testimonials", "grid")}
    />
  )
}
