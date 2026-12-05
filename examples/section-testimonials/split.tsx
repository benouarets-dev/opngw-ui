"use client"

import {
  SectionTestimonials,
  type SectionTestimonialsProps,
} from "@/components/opngw/section-testimonials"
import { sample } from "@/examples/sections"

/** The testimonials section, split with photo variant. */
export default function SectionTestimonialsSplit() {
  return (
    <SectionTestimonials
      {...sample<SectionTestimonialsProps>("testimonials", "split")}
    />
  )
}
