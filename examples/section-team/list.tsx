"use client"

import {
  SectionTeam,
  type SectionTeamProps,
} from "@/components/opngw/section-team"
import { sample } from "@/examples/sections"

/** The team section, list variant. */
export default function SectionTeamList() {
  return <SectionTeam {...sample<SectionTeamProps>("team", "list")} />
}
