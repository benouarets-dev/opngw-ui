"use client"

import {
  SectionNavbar,
  type SectionNavbarProps,
} from "@/components/opngw/section-navbar"
import { sample } from "@/examples/sections"

/** The navigation bar section, mega menu variant. */
export default function SectionNavbarMega() {
  return <SectionNavbar {...sample<SectionNavbarProps>("navbar", "mega")} />
}
