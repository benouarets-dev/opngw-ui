"use client"

import {
  SectionFooter,
  type SectionFooterProps,
} from "@/components/opngw/section-footer"
import { sample } from "@/examples/sections"

/** The footer section, with newsletter variant. */
export default function SectionFooterNewsletter() {
  return (
    <SectionFooter {...sample<SectionFooterProps>("footer", "newsletter")} />
  )
}
