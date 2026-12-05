"use client"

import {
  SectionTestimonials,
  type SectionTestimonialsProps,
} from "@/components/opngw/section-testimonials"
import { sample } from "@/examples/sections"

/** The testimonials section, single quote variant. */
export default function SectionTestimonialsSingle() {
  return (
    <SectionTestimonials
      {...sample<SectionTestimonialsProps>("testimonials", "single")}
    />
  )
}
