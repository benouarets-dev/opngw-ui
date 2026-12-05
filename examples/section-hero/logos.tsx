"use client"

import {
  SectionHero,
  type SectionHeroProps,
} from "@/components/opngw/section-hero"
import { sample } from "@/examples/sections"

/** The hero section, with logos variant. */
export default function SectionHeroLogos() {
  return <SectionHero {...sample<SectionHeroProps>("hero", "logos")} />
}
