"use client"

import {
  SectionError,
  type SectionErrorProps,
} from "@/components/opngw/section-error"
import { sample } from "@/examples/sections"

/** The error and status section, coming soon variant. */
export default function SectionErrorComingSoon() {
  return <SectionError {...sample<SectionErrorProps>("error", "coming-soon")} />
}
