"use client"

import { SurveyReport } from "@/components/opngw/csat-nps"
import { NPS_RESPONSES, NPS_TREND } from "@/examples/support"

/** The NPS report with detractors, passives and promoters. */
export default function NpsReport() {
  return (
    <SurveyReport
      kind="nps"
      responses={NPS_RESPONSES}
      trend={NPS_TREND}
      sent={300}
      groupKeys={["channel", "agent"]}
      className="w-full"
    />
  )
}
