"use client"

import { SankeyChart } from "@/components/opngw/sankey-chart"

import { funnelFlow } from "../dashboards-pro"

/** Traffic source → landing page → outcome; hover a node to light its flows. */
export default function SankeyChartDemo() {
  return (
    <SankeyChart
      className="w-full max-w-4xl"
      title="Visitor flow"
      description="Last 30 days"
      nodes={funnelFlow.nodes}
      links={funnelFlow.links}
    />
  )
}
