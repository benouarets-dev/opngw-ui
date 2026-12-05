"use client"

import {
  SectionStats,
  type SectionStatsProps,
} from "@/components/opngw/section-stats"
import { sample } from "@/examples/sections"

/** The stats section, cards variant. */
export default function SectionStatsCards() {
  return <SectionStats {...sample<SectionStatsProps>("stats", "cards")} />
}
