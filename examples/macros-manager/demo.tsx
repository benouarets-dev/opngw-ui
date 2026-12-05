"use client"

import { toast } from "sonner"

import { MacrosManager } from "@/components/opngw/macros-manager"
import { AGENTS_DIR, MACRO_VARIABLES, MACROS } from "@/examples/support"

/**
 * Canned responses by folder: edit the text, insert variables at the cursor, add actions (status,
 * priority, tags, assignee, group) and check the live preview with sample values.
 */
export default function MacrosManagerDemo() {
  return (
    <MacrosManager
      defaultMacros={MACROS}
      variables={MACRO_VARIABLES}
      agents={AGENTS_DIR.map((a) => a.name)}
      groups={["Tier 1", "Tier 2", "Billing"]}
      onSave={(m) => toast(`Saved “${m.title}”`)}
      className="w-full"
    />
  )
}
