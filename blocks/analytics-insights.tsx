"use client"

import * as React from "react"

import {
  type AnalyticsFilter,
  addFilter,
  AnalyticsFilterBar,
} from "@/components/opngw/analytics-filter-bar"
import {
  type FunnelDefinitionStep,
  FunnelAnalysis,
} from "@/components/opngw/funnel-analysis"
import { PageHeader } from "@/components/opngw/page-header"
import {
  type RetentionPeriod,
  RetentionCohorts,
} from "@/components/opngw/retention-cohorts"
import { TimeRangePicker } from "@/components/opngw/time-range-picker"
import { UserJourney } from "@/components/opngw/user-journey"
import { Card } from "@/components/ui/card"
import {
  EVENTS,
  FUNNEL_STEPS,
  funnelResults,
  journeyPaths,
  PAGES,
  queryAnalytics,
  RANGES,
  retentionCohorts,
  suggestionsFor,
  valueLabel,
} from "@/examples/analytics"

import { BASE, MockConsole } from "./mock"

/**
 * Funnels, retention and journeys of a website on the same generated visits as the dashboard:
 * an editable sign-up funnel with drop-off and time between steps, weekly or monthly retention
 * cohorts and the paths visitors take from their entry page. Filters and the time range apply
 * to all three; clicking a page in the journey adds it as a filter.
 */
export default function AnalyticsInsightsBlock() {
  const [range, setRange] = React.useState("90d")
  const [filters, setFilters] = React.useState<AnalyticsFilter[]>([])
  const [steps, setSteps] = React.useState<FunnelDefinitionStep[]>(FUNNEL_STEPS)
  const [period, setPeriod] = React.useState<RetentionPeriod>("week")
  const visits = React.useMemo(
    () => queryAnalytics({ range, filters, granularity: "week" }).visits,
    [range, filters]
  )
  const results = React.useMemo(
    () => funnelResults(steps, visits),
    [steps, visits]
  )
  const paths = React.useMemo(() => journeyPaths(visits), [visits])
  const cohorts = React.useMemo(
    () => retentionCohorts(period, filters),
    [period, filters]
  )
  return (
    <MockConsole pathname={`${BASE}/analytics`}>
      <PageHeader
        title="Funnels & retention"
        description="How visitors of acme.dev convert, come back and move through the site."
      />
      <div className="flex flex-col gap-4">
        <AnalyticsFilterBar
          filters={filters}
          onFiltersChange={setFilters}
          suggestions={suggestionsFor}
          formatValue={valueLabel}
        >
          <TimeRangePicker
            value={range}
            presets={RANGES.filter((r) => r.value !== "24h")}
            custom={false}
            onValueChange={setRange}
          />
        </AnalyticsFilterBar>
        <FunnelAnalysis
          steps={steps}
          onStepsChange={setSteps}
          results={results}
          suggestions={{ page: [...PAGES], event: [...EVENTS] }}
        />
        <Card className="px-4 py-4">
          <RetentionCohorts
            cohorts={cohorts}
            period={period}
            onPeriodChange={setPeriod}
            periods={period === "week" ? 10 : 5}
            timeZone="UTC"
          />
        </Card>
        <Card className="gap-3 px-4 py-4">
          <h3 className="text-sm font-medium">User journeys</h3>
          <UserJourney
            paths={paths}
            onSelect={(page) =>
              setFilters((f) =>
                addFilter(f, { dimension: "page", operator: "is", value: page })
              )
            }
          />
        </Card>
      </div>
    </MockConsole>
  )
}
