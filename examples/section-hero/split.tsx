"use client"

import {
  SectionHero,
  type SectionHeroProps,
} from "@/components/opngw/section-hero"
import { sample } from "@/examples/sections"

/** The hero section, split with image variant. */
export default function SectionHeroSplit() {
  return <SectionHero {...sample<SectionHeroProps>("hero", "split")} />
}
