"use client"

import * as React from "react"

import {
  AutomationRuleBuilder,
  AutomationRuleList,
} from "@/components/opngw/support-automations"
import { AUTOMATION_RULES } from "@/examples/support"

/** The rules in order beside the builder of the selected one. */
export default function AutomationRuleListExample() {
  const [selected, setSelected] = React.useState(AUTOMATION_RULES[0].id)
  const rule = AUTOMATION_RULES.find((r) => r.id === selected)!
  return (
    <div className="@container w-full">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 @3xl:grid-cols-[18rem_minmax(0,1fr)]">
        <AutomationRuleList
          defaultRules={AUTOMATION_RULES}
          selected={selected}
          onSelect={setSelected}
        />
        <AutomationRuleBuilder key={rule.id} defaultValue={rule} />
      </div>
    </div>
  )
}
