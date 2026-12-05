"use client"

import {
  SectionHero,
  type SectionHeroProps,
} from "@/components/opngw/section-hero"
import { sample } from "@/examples/sections"

/** The hero section, with video variant. */
export default function SectionHeroVideo() {
  return <SectionHero {...sample<SectionHeroProps>("hero", "video")} />
}
