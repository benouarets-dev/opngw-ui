"use client"

import * as React from "react"

import { WafRules } from "@/components/opngw/waf-rules"

import {
  INSPECTED_REQUEST,
  testWafRequest,
  VIRTUAL_PATCHES,
  WAF_EXCLUSIONS,
  WAF_RULE_SETS,
} from "../security"

/** Rule sets with modes, virtual patches, exclusions, a request inspector and the test tool. */
export default function WafRulesDemo() {
  const [sets, setSets] = React.useState(WAF_RULE_SETS)
  const [patches, setPatches] = React.useState(VIRTUAL_PATCHES)
  const [exclusions, setExclusions] = React.useState(WAF_EXCLUSIONS)
  return (
    <WafRules
      className="w-full"
      ruleSets={sets}
      patches={patches}
      exclusions={exclusions}
      inspected={INSPECTED_REQUEST}
      onModeChange={(id, mode) =>
        setSets((s) => s.map((x) => (x.id === id ? { ...x, mode } : x)))
      }
      onTogglePatch={(id, enabled) =>
        setPatches((p) => p.map((x) => (x.id === id ? { ...x, enabled } : x)))
      }
      onAddExclusion={(x) =>
        setExclusions((e) => [...e, { ...x, id: `ex-${e.length + 1}` }])
      }
      onRemoveExclusion={(id) =>
        setExclusions((e) => e.filter((x) => x.id !== id))
      }
      onTest={testWafRequest}
    />
  )
}
