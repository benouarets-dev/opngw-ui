"use client"

import {
  SectionHero,
  type SectionHeroProps,
} from "@/components/opngw/section-hero"
import { sample } from "@/examples/sections"

/** The hero section, email capture variant. */
export default function SectionHeroForm() {
  return <SectionHero {...sample<SectionHeroProps>("hero", "form")} />
}
