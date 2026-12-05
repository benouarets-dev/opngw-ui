"use client"

import * as React from "react"

import {
  AnalyticsChart,
  type AnalyticsGranularity,
} from "@/components/opngw/analytics-chart"

import { queryAnalytics } from "../analytics"

/** 90 days of visitors and pageviews with the previous 90 days dashed, deploys and campaigns. */
export default function AnalyticsChartDemo() {
  const [granularity, setGranularity] =
    React.useState<AnalyticsGranularity>("day")
  const data = React.useMemo(
    () => queryAnalytics({ range: "90d", filters: [], granularity }),
    [granularity]
  )
  return (
    <AnalyticsChart
      className="w-full"
      data={data.chart}
      annotations={data.annotations}
      granularity={granularity}
      granularities={["day", "week"]}
      onGranularityChange={setGranularity}
      compare
      timeZone="UTC"
    />
  )
}
