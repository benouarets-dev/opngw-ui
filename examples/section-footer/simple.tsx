"use client"

import {
  SectionFooter,
  type SectionFooterProps,
} from "@/components/opngw/section-footer"
import { sample } from "@/examples/sections"

/** The footer section, simple variant. */
export default function SectionFooterSimple() {
  return <SectionFooter {...sample<SectionFooterProps>("footer", "simple")} />
}
