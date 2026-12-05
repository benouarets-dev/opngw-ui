"use client"

import { SankeyChart } from "@/components/opngw/sankey-chart"

import { funnelFlow } from "../dashboards-pro"

/** Ribbons coloured by outcome; "Left" in neutral ink. */
export default function SankeyChartTarget() {
  return (
    <SankeyChart
      className="w-full max-w-4xl"
      title="Where visits end"
      colorBy="target"
      height={300}
      nodes={funnelFlow.nodes.map((n) =>
        n.key === "left" ? { ...n, color: "var(--muted-foreground)" } : n
      )}
      links={funnelFlow.links}
    />
  )
}
