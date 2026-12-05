"use client"

import { BulletChart } from "@/components/opngw/bullet-chart"

import { kpiTargets } from "../dashboards-pro"

/** Quarterly KPIs as bullet charts: actual bar, target tick, grey qualitative ranges. */
export default function BulletChartDemo() {
  return (
    <BulletChart
      className="w-full max-w-2xl"
      title="Q4 KPIs"
      description="Against targets"
      items={kpiTargets}
    />
  )
}
