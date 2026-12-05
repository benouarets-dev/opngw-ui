"use client"

import {
  SectionError,
  type SectionErrorProps,
} from "@/components/opngw/section-error"
import { sample } from "@/examples/sections"

/** The error and status section, maintenance variant. */
export default function SectionErrorMaintenance() {
  return <SectionError {...sample<SectionErrorProps>("error", "maintenance")} />
}
