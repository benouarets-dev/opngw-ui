"use client"

import { toast } from "sonner"

import { AutomationRuleBuilder } from "@/components/opngw/support-automations"
import { AUTOMATION_RULES } from "@/examples/support"

/** A trigger as When → If → Then: pick the event, all/any conditions and the actions. */
export default function SupportAutomationsDemo() {
  return (
    <AutomationRuleBuilder
      defaultValue={AUTOMATION_RULES[0]}
      onSave={(r) => toast(`Saved “${r.name}”`)}
      onTest={(r) => toast(`“${r.name}” would run on #4821`)}
      className="w-full"
    />
  )
}
