"use client"

import {
  SectionContact,
  type SectionContactProps,
} from "@/components/opngw/section-contact"
import { sample } from "@/examples/sections"

/** The contact section, channel cards variant. */
export default function SectionContactCards() {
  return <SectionContact {...sample<SectionContactProps>("contact", "cards")} />
}
