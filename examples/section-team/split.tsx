"use client"

import {
  SectionTeam,
  type SectionTeamProps,
} from "@/components/opngw/section-team"
import { sample } from "@/examples/sections"

/** The team section, split variant. */
export default function SectionTeamSplit() {
  return <SectionTeam {...sample<SectionTeamProps>("team", "split")} />
}
