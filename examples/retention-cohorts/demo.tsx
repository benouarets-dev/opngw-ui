"use client"

import * as React from "react"

import {
  RetentionCohorts,
  type RetentionPeriod,
} from "@/components/opngw/retention-cohorts"

import { retentionCohorts } from "../analytics"

/** Weekly or monthly cohorts of first visits and how many came back. */
export default function RetentionCohortsDemo() {
  const [period, setPeriod] = React.useState<RetentionPeriod>("week")
  const cohorts = React.useMemo(() => retentionCohorts(period, []), [period])
  return (
    <RetentionCohorts
      className="w-full"
      cohorts={cohorts}
      period={period}
      onPeriodChange={setPeriod}
      periods={period === "week" ? 10 : 5}
      timeZone="UTC"
    />
  )
}
