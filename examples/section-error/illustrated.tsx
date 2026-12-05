"use client"

import {
  SectionError,
  type SectionErrorProps,
} from "@/components/opngw/section-error"
import { sample } from "@/examples/sections"

/** The error and status section, illustrated variant. */
export default function SectionErrorIllustrated() {
  return <SectionError {...sample<SectionErrorProps>("error", "illustrated")} />
}
