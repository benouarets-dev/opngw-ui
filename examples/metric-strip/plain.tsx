"use client"

import { MetricCell } from "@/registry/opngw/metric-cell"
import { MetricStrip } from "@/registry/opngw/metric-strip"

/** Only a title: no period, no link, no footnote; cells without series. */
export default function MetricStripPlain() {
  return (
    <MetricStrip title="Usage">
      <MetricCell label="Applications" value="12" hint="3 sleeping" />
      <MetricCell label="Routes" value="48" />
      <MetricCell
        label="Certificates"
        value="31"
        tone="success"
        hint="All valid"
      />
    </MetricStrip>
  )
}
