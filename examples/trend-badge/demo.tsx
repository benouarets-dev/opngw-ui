"use client"

import { TrendBadge } from "@/components/opngw/trend-badge"

/** Up is good for requests, down is good for errors; flat and neutral changes stay grey. */
export default function TrendBadgeDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <TrendBadge value="12 %" direction="up" />
      <TrendBadge value="8 %" direction="up" goodDirection="down" />
      <TrendBadge
        value="23 %"
        direction="down"
        goodDirection="down"
        variant="pill"
      />
      <TrendBadge value="4 %" direction="down" variant="pill" />
      <TrendBadge value="0 %" direction="flat" />
      <TrendBadge value="3 %" direction="up" goodDirection="none" />
    </div>
  )
}
