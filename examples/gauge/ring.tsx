"use client"

import { Gauge } from "@/components/opngw/gauge"

/** Progress rings; free space uses `direction="below"`, so low values turn red. */
export default function GaugeRing() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Gauge variant="ring" size={112} label="Build" value={64} unit="%" />
      <Gauge
        variant="ring"
        size={112}
        label="Free space"
        value={12}
        unit="%"
        direction="below"
        thresholds={[
          { value: 25, tone: "warning", label: "Low" },
          { value: 10, tone: "danger", label: "Critical" },
        ]}
      />
      <Gauge
        variant="ring"
        size={112}
        label="Error budget"
        value={82}
        unit="%"
        direction="below"
        thresholds={[{ value: 100, tone: "success", label: "Healthy" }]}
      />
    </div>
  )
}
