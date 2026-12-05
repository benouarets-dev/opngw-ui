"use client"

import {
  SectionNavbar,
  type SectionNavbarProps,
} from "@/components/opngw/section-navbar"
import { sample } from "@/examples/sections"

/** The navigation bar section, inverted variant. */
export default function SectionNavbarInverted() {
  return <SectionNavbar {...sample<SectionNavbarProps>("navbar", "inverted")} />
}
