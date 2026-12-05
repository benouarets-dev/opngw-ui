"use client"

import {
  SectionStats,
  type SectionStatsProps,
} from "@/components/opngw/section-stats"
import { sample } from "@/examples/sections"

/** The stats section, dividers variant. */
export default function SectionStatsDividers() {
  return <SectionStats {...sample<SectionStatsProps>("stats", "dividers")} />
}
