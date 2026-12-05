"use client"

import { AssignmentRules } from "@/components/opngw/support-automations"
import { ASSIGNABLE_AGENTS, SKILLS } from "@/examples/support"

/**
 * Assignment: round robin, load balanced or skills-based routing over the agents' skills, load
 * and availability, with a simulator that assigns test tickets.
 */
export default function AssignmentRulesExample() {
  return (
    <AssignmentRules
      defaultMethod="skills"
      defaultAgents={ASSIGNABLE_AGENTS}
      allSkills={SKILLS}
      className="w-full"
    />
  )
}
