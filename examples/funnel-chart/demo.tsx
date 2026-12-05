"use client"

import { FunnelChart } from "@/components/opngw/funnel-chart"

import { funnel } from "../dashboards"

/** A checkout funnel with conversion and drop-off per step. */
export default function FunnelChartDemo() {
  return <FunnelChart className="w-full max-w-lg" steps={funnel} />
}
