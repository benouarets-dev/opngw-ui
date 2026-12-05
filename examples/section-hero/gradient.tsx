"use client"

import {
  SectionHero,
  type SectionHeroProps,
} from "@/components/opngw/section-hero"
import { sample } from "@/examples/sections"

/** The hero section, gradient mesh variant. */
export default function SectionHeroGradient() {
  return <SectionHero {...sample<SectionHeroProps>("hero", "gradient")} />
}
