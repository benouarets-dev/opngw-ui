"use client"

import {
  SectionTeam,
  type SectionTeamProps,
} from "@/components/opngw/section-team"
import { sample } from "@/examples/sections"

/** The team section, compact variant. */
export default function SectionTeamCompact() {
  return <SectionTeam {...sample<SectionTeamProps>("team", "compact")} />
}
