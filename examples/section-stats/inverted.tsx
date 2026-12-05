"use client"

import {
  SectionStats,
  type SectionStatsProps,
} from "@/components/opngw/section-stats"
import { sample } from "@/examples/sections"

/** The stats section, inverted variant. */
export default function SectionStatsInverted() {
  return <SectionStats {...sample<SectionStatsProps>("stats", "inverted")} />
}
