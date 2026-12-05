"use client"

import {
  SectionContact,
  type SectionContactProps,
} from "@/components/opngw/section-contact"
import { sample } from "@/examples/sections"

/** The contact section, form and details variant. */
export default function SectionContactDemo() {
  return <SectionContact {...sample<SectionContactProps>("contact", "split")} />
}
