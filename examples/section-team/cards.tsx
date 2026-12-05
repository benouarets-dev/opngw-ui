"use client"

import {
  SectionTeam,
  type SectionTeamProps,
} from "@/components/opngw/section-team"
import { sample } from "@/examples/sections"

/** The team section, cards variant. */
export default function SectionTeamCards() {
  return <SectionTeam {...sample<SectionTeamProps>("team", "cards")} />
}
