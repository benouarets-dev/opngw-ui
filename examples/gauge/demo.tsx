"use client"

import { Gauge } from "@/components/opngw/gauge"

const thresholds = [
  { value: 70, tone: "warning" as const, label: "High" },
  { value: 90, tone: "danger" as const, label: "Critical" },
]

/** Arc gauges with warning and critical thresholds marked as ticks. */
export default function GaugeDemo() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Gauge label="CPU" value={46} unit="%" thresholds={thresholds} />
      <Gauge label="Memory" value={78} unit="%" thresholds={thresholds} />
      <Gauge label="Disk" value={94} unit="%" thresholds={thresholds} />
    </div>
  )
}
