"use client"

import { SurveyReport } from "@/components/opngw/csat-nps"
import { CSAT_RESPONSES, CSAT_TREND } from "@/examples/support"

/** The CSAT report: score trend, distribution, breakdown by agent or channel, and comments. */
export default function CsatReport() {
  return (
    <SurveyReport
      kind="csat"
      responses={CSAT_RESPONSES}
      trend={CSAT_TREND}
      sent={140}
      groupKeys={["agent", "channel"]}
      className="w-full"
    />
  )
}
