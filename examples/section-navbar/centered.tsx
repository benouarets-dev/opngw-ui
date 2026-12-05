"use client"

import {
  SectionNavbar,
  type SectionNavbarProps,
} from "@/components/opngw/section-navbar"
import { sample } from "@/examples/sections"

/** The navigation bar section, centred links variant. */
export default function SectionNavbarCentered() {
  return <SectionNavbar {...sample<SectionNavbarProps>("navbar", "centered")} />
}
