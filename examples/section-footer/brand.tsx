"use client"

import {
  SectionFooter,
  type SectionFooterProps,
} from "@/components/opngw/section-footer"
import { sample } from "@/examples/sections"

/** The footer section, big brand variant. */
export default function SectionFooterBrand() {
  return <SectionFooter {...sample<SectionFooterProps>("footer", "brand")} />
}
