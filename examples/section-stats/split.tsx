"use client"

import {
  SectionStats,
  type SectionStatsProps,
} from "@/components/opngw/section-stats"
import { sample } from "@/examples/sections"

/** The stats section, split with image variant. */
export default function SectionStatsSplit() {
  return <SectionStats {...sample<SectionStatsProps>("stats", "split")} />
}
