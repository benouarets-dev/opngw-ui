"use client"

import { BulletChart } from "@/components/opngw/bullet-chart"

import { kpiTargets } from "../dashboards-pro"

/** Vertical bullets side by side. */
export default function BulletChartVertical() {
  return (
    <BulletChart
      className="w-full max-w-xl"
      title="Q4 KPIs"
      orientation="vertical"
      items={kpiTargets.slice(0, 3)}
    />
  )
}
