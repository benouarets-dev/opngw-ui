"use client"

import {
  SectionFooter,
  type SectionFooterProps,
} from "@/components/opngw/section-footer"
import { sample } from "@/examples/sections"

/** The footer section, centred variant. */
export default function SectionFooterCentered() {
  return <SectionFooter {...sample<SectionFooterProps>("footer", "centered")} />
}
