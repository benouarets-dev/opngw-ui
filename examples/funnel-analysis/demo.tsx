"use client"

import * as React from "react"

import {
  FunnelAnalysis,
  type FunnelDefinitionStep,
} from "@/components/opngw/funnel-analysis"

import {
  EVENTS,
  FUNNEL_STEPS,
  funnelResults,
  PAGES,
  queryAnalytics,
} from "../analytics"

const { visits } = queryAnalytics({
  range: "90d",
  filters: [],
  granularity: "week",
})

/** The sign-up funnel of 90 days; edit, reorder or add steps and the results follow. */
export default function FunnelAnalysisDemo() {
  const [steps, setSteps] = React.useState<FunnelDefinitionStep[]>(FUNNEL_STEPS)
  const results = React.useMemo(() => funnelResults(steps, visits), [steps])
  return (
    <FunnelAnalysis
      className="w-full"
      steps={steps}
      onStepsChange={setSteps}
      results={results}
      suggestions={{ page: [...PAGES], event: [...EVENTS] }}
    />
  )
}
