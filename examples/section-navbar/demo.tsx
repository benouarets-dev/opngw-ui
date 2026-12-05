"use client"

import {
  SectionNavbar,
  type SectionNavbarProps,
} from "@/components/opngw/section-navbar"
import { sample } from "@/examples/sections"

/** The navigation bar section, simple variant. */
export default function SectionNavbarDemo() {
  return <SectionNavbar {...sample<SectionNavbarProps>("navbar", "simple")} />
}
