import { FunnelAnalysis } from "@/components/opngw/funnel-analysis"

import { FUNNEL_STEPS, funnelResults, queryAnalytics } from "../analytics"

const { visits } = queryAnalytics({
  range: "30d",
  filters: [],
  granularity: "day",
})
const steps = FUNNEL_STEPS.slice(0, 3)

/**
 * A read-only funnel report in German on the server: without `onStepsChange` the steps cannot be
 * edited, and numbers, shares and durations follow `locale`.
 */
export default function FunnelAnalysisGermanReport() {
  return (
    <FunnelAnalysis
      className="w-full"
      steps={steps}
      results={funnelResults(steps, visits)}
      locale="de"
      labels={{
        steps: "Schritte",
        addStep: "Schritt hinzufügen",
        removeStep: "Schritt entfernen",
        moveUp: "Nach oben",
        moveDown: "Nach unten",
        page: "Seite",
        event: "Ereignis",
        kind: "Art",
        match: "Pfad oder Ereignisname",
        step: "Schritt {n}",
        overall: "Gesamtkonversion",
        overallHint: "{from} → {to}",
        table: "Trichterschritte",
        visitors: "Besucher",
        conversion: "Konversion",
        dropOff: "Absprung",
        time: "Zeit seit vorherigem",
        empty: "Mindestens zwei Schritte hinzufügen.",
        fromPrevious: "{share} vom vorherigen",
        ofFirst: "{share} von allen",
      }}
    />
  )
}
