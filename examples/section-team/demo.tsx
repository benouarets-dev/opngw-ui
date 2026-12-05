"use client"

import {
  SectionTeam,
  type SectionTeamProps,
} from "@/components/opngw/section-team"
import { sample } from "@/examples/sections"

/** The team section, portrait grid variant. */
export default function SectionTeamDemo() {
  return <SectionTeam {...sample<SectionTeamProps>("team", "grid")} />
}
