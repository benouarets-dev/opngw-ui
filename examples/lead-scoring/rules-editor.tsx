"use client"

import * as React from "react"

import { ScoreRulesEditor } from "@/components/opngw/lead-scoring"
import { LEADS, SCORE_FIELDS, SCORE_RULES } from "@/examples/crm"

/** The score rules: fit and engagement side by side, the MQL / SQL thresholds and the live distribution of 60 leads. */
export default function LeadScoringRulesEditor() {
  const [rules, setRules] = React.useState(SCORE_RULES)
  const [thresholds, setThresholds] = React.useState({ mql: 40, sql: 70 })
  return (
    <ScoreRulesEditor
      className="w-full"
      layout="columns"
      rules={rules}
      onChange={setRules}
      fields={SCORE_FIELDS}
      thresholds={thresholds}
      onThresholdsChange={setThresholds}
      leads={LEADS}
    />
  )
}
