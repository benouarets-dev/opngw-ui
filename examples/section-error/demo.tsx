"use client"

import {
  SectionError,
  type SectionErrorProps,
} from "@/components/opngw/section-error"
import { sample } from "@/examples/sections"

/** The error and status section, 404 variant. */
export default function SectionErrorDemo() {
  return <SectionError {...sample<SectionErrorProps>("error", "not-found")} />
}
