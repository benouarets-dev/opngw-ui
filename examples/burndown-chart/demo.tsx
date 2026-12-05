"use client"

import { BurndownChart } from "@/components/opngw/burndown-chart"
import { burndown } from "@/examples/projects"

/** Three points were added on Dec 5; the guideline starts from the first day's total. */
export default function BurndownChartDemo() {
  return (
    <BurndownChart
      title="Burndown"
      description="WEB Sprint 14 · story points"
      data={burndown}
      today="Dec 6"
      className="w-full"
    />
  )
}
