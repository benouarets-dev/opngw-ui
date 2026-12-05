"use client"

import {
  SectionNavbar,
  type SectionNavbarProps,
} from "@/components/opngw/section-navbar"
import { sample } from "@/examples/sections"

/** The navigation bar section, floating variant. */
export default function SectionNavbarFloating() {
  return <SectionNavbar {...sample<SectionNavbarProps>("navbar", "floating")} />
}
