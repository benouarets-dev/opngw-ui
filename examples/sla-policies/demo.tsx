"use client"

import { toast } from "sonner"

import { SlaPolicyEditor } from "@/components/opngw/sla-policies"
import { SCHEDULES, SLA_POLICIES } from "@/examples/support"

/**
 * An SLA policy: first response, next response and resolution targets per priority in min, h or
 * d, business or calendar hours, and breach rules.
 */
export default function SlaPoliciesDemo() {
  return (
    <SlaPolicyEditor
      defaultValue={SLA_POLICIES[0]}
      schedules={SCHEDULES}
      onSave={(p) => toast(`Saved ${p.name}`)}
      className="w-full"
    />
  )
}
