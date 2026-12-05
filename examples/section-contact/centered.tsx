"use client"

import {
  SectionContact,
  type SectionContactProps,
} from "@/components/opngw/section-contact"
import { sample } from "@/examples/sections"

/** The contact section, centred form variant. */
export default function SectionContactCentered() {
  return (
    <SectionContact {...sample<SectionContactProps>("contact", "centered")} />
  )
}
