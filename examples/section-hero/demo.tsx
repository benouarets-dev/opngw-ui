"use client"

import {
  SectionHero,
  type SectionHeroProps,
} from "@/components/opngw/section-hero"
import { sample } from "@/examples/sections"

/** The hero section, centred variant. */
export default function SectionHeroDemo() {
  return <SectionHero {...sample<SectionHeroProps>("hero", "centered")} />
}
