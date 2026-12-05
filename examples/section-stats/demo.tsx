"use client"

import {
  SectionStats,
  type SectionStatsProps,
} from "@/components/opngw/section-stats"
import { sample } from "@/examples/sections"

/** The stats section, row variant. */
export default function SectionStatsDemo() {
  return <SectionStats {...sample<SectionStatsProps>("stats", "row")} />
}
