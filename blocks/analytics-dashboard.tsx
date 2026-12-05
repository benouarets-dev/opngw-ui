"use client"

import { CodeIcon } from "lucide-react"
import * as React from "react"

import {
  type AnalyticsGranularity,
  AnalyticsChart,
} from "@/components/opngw/analytics-chart"
import {
  type AnalyticsFilter,
  type AnalyticsSegment,
  addFilter,
  AnalyticsFilterBar,
  filtersToParams,
} from "@/components/opngw/analytics-filter-bar"
import { AnalyticsOverview } from "@/components/opngw/analytics-overview"
import { BreakdownTable } from "@/components/opngw/breakdown-table"
import { GoalsAndEvents } from "@/components/opngw/goals-and-events"
import { PageHeader } from "@/components/opngw/page-header"
import { TrackingSnippetDialog } from "@/components/opngw/site-settings"
import { TimeRangePicker } from "@/components/opngw/time-range-picker"
import { WebsiteSwitcher } from "@/components/opngw/website-switcher"
import { WorldMap } from "@/components/opngw/world-map"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  DEFAULT_GRANULARITY,
  GRANULARITIES,
  LIVE_NOW,
  mockFavicon,
  PREVIOUS_LABEL,
  PROXY_EXAMPLE,
  queryAnalytics,
  RANGES,
  SITE,
  SITES,
  suggestionsFor,
  valueLabel,
} from "@/examples/analytics"

import { BASE, MockConsole } from "./mock"

/**
 * A web-analytics dashboard like Umami or Plausible on 180 days of generated, anonymous visits:
 * website switcher, time range with comparison, filters and saved segments, the KPI strip, the
 * visitors chart with deploys and campaigns, ranked breakdowns, a world map and goals. Every
 * click on a row, a country or a goal adds a filter that applies to all widgets.
 */
export default function AnalyticsDashboardBlock() {
  const [site, setSite] = React.useState(SITE.id)
  const [range, setRange] = React.useState("30d")
  const [granularity, setGranularity] = React.useState<AnalyticsGranularity>(
    DEFAULT_GRANULARITY["30d"]
  )
  const [compare, setCompare] = React.useState(true)
  const [filters, setFilters] = React.useState<AnalyticsFilter[]>([])
  const [segments, setSegments] = React.useState<AnalyticsSegment[]>([
    {
      id: "de-mobile",
      name: "Germany on mobile",
      filters: [
        { dimension: "country", operator: "is", value: "DE" },
        { dimension: "device", operator: "is", value: "mobile" },
      ],
    },
    {
      id: "launch",
      name: "Launch week newsletter",
      filters: [
        { dimension: "utm_campaign", operator: "is", value: "launch-week" },
      ],
    },
  ])
  const [snippet, setSnippet] = React.useState(false)
  const data = React.useMemo(
    () => queryAnalytics({ range, filters, granularity }),
    [range, filters, granularity]
  )
  const filter = (dimension: string, value: string) =>
    setFilters((f) => addFilter(f, { dimension, operator: "is", value }))
  const active = filters.filter((f) => f.operator === "is")
  const query = filtersToParams(
    filters,
    new URLSearchParams({ range })
  ).toString()
  const metrics = compare
    ? data.metrics
    : data.metrics.map((m) => ({ ...m, previous: undefined }))

  return (
    <MockConsole pathname={`${BASE}/analytics`} live>
      <PageHeader
        title="Web analytics"
        description="Cookieless, aggregate statistics of your sites. No personal data is collected."
        meta={
          <span className="font-mono text-xs break-all text-muted-foreground">
            ?{query}
          </span>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <WebsiteSwitcher
            sites={SITES}
            value={site}
            onValueChange={setSite}
            favicon={mockFavicon}
          />
          <Button variant="outline" onClick={() => setSnippet(true)}>
            <CodeIcon />
            Tracking code
          </Button>
        </div>
      </PageHeader>
      <TrackingSnippetDialog
        open={snippet}
        onOpenChange={setSnippet}
        scriptUrl="https://analytics.acme.dev/script.js"
        siteId={site}
        domain={SITES.find((s) => s.id === site)?.domain}
        proxyExample={PROXY_EXAMPLE}
      />
      <div className="flex flex-col gap-4">
        <AnalyticsFilterBar
          filters={filters}
          onFiltersChange={setFilters}
          suggestions={suggestionsFor}
          formatValue={valueLabel}
          segments={segments}
          onSaveSegment={(name, f) =>
            setSegments((s) => [
              ...s,
              { id: `segment-${s.length + 1}`, name, filters: f },
            ])
          }
          onDeleteSegment={(id) =>
            setSegments((s) => s.filter((x) => x.id !== id))
          }
        >
          <div className="flex items-center gap-2">
            <Switch
              id="analytics-compare"
              checked={compare}
              onCheckedChange={(c: boolean) => setCompare(c)}
            />
            <Label htmlFor="analytics-compare" className="text-sm">
              Compare
            </Label>
          </div>
          <TimeRangePicker
            value={range}
            presets={RANGES}
            custom={false}
            onValueChange={(r) => {
              setRange(r)
              setGranularity(DEFAULT_GRANULARITY[r])
            }}
          />
        </AnalyticsFilterBar>
        <AnalyticsOverview
          metrics={metrics}
          live={LIVE_NOW}
          previousLabel={PREVIOUS_LABEL[range]}
        />
        <Card className="px-4 py-4">
          <AnalyticsChart
            data={data.chart}
            annotations={data.annotations}
            granularity={granularity}
            granularities={GRANULARITIES[range]}
            onGranularityChange={setGranularity}
            compare={compare}
            timeZone="UTC"
          />
        </Card>
        <div className="grid gap-4 lg:grid-cols-2">
          <BreakdownTable
            title="Pages"
            tabs={data.tabs.pages}
            onSelect={filter}
            active={active}
          />
          <BreakdownTable
            title="Sources"
            tabs={data.tabs.sources}
            onSelect={filter}
            active={active}
            favicon={mockFavicon}
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Card className="gap-3 px-4 py-4">
            <h3 className="text-sm font-medium">Visitors by country</h3>
            <WorldMap
              data={data.countries}
              onSelect={(c) => filter("country", c)}
              selected={active
                .filter((f) => f.dimension === "country")
                .map((f) => f.value)}
            />
          </Card>
          <BreakdownTable
            title="Location"
            tabs={data.tabs.locations}
            onSelect={filter}
            active={active}
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <BreakdownTable
            title="Devices"
            tabs={data.tabs.devices}
            onSelect={filter}
            active={active}
          />
          <BreakdownTable
            title="Events"
            tabs={data.tabs.events}
            onSelect={filter}
            active={active}
          />
        </div>
        <GoalsAndEvents
          goals={data.goals}
          totalVisitors={data.totalVisitors}
          properties={data.properties}
          onFilter={filter}
        />
      </div>
    </MockConsole>
  )
}
