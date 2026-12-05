"use client"

import {
  SectionFooter,
  type SectionFooterProps,
} from "@/components/opngw/section-footer"
import { sample } from "@/examples/sections"

/** The footer section, columns variant. */
export default function SectionFooterDemo() {
  return <SectionFooter {...sample<SectionFooterProps>("footer", "columns")} />
}
