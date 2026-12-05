"use client"

import * as React from "react"

import { BreakdownTable } from "@/components/opngw/breakdown-table"
import { PageHeader } from "@/components/opngw/page-header"
import { RealtimeFeed } from "@/components/opngw/realtime-feed"
import { WebsiteSwitcher } from "@/components/opngw/website-switcher"
import { WorldMap } from "@/components/opngw/world-map"
import { Card } from "@/components/ui/card"
import { countryName } from "@/components/opngw/analytics-format"
import {
  mockFavicon,
  NOW,
  REALTIME_VISITS,
  realtimeClock,
  SITE,
  SITES,
  subscribeRealtime,
} from "@/examples/analytics"

import { BASE, MockConsole } from "./mock"

const countries = new Map<string, number>()
const referrers = new Map<string, number>()
for (const v of REALTIME_VISITS) {
  if (v.country) countries.set(v.country, (countries.get(v.country) ?? 0) + 1)
  referrers.set(v.referrer ?? "", (referrers.get(v.referrer ?? "") ?? 0) + 1)
}

/**
 * The realtime view of a website: current visitors, pageviews per minute over the last half
 * hour, active pages and a live list of anonymous hits from a simulated stream, next to the
 * countries and referrers of the last 30 minutes.
 */
export default function AnalyticsRealtimeBlock() {
  const [site, setSite] = React.useState(SITE.id)
  return (
    <MockConsole pathname={`${BASE}/analytics`} live>
      <PageHeader
        title="Realtime"
        description="Visitors on acme.dev in the last 30 minutes. Anonymous, nothing is stored about a person."
      >
        <WebsiteSwitcher
          sites={SITES}
          value={site}
          onValueChange={setSite}
          favicon={mockFavicon}
        />
      </PageHeader>
      <RealtimeFeed
        key={site}
        visits={site === SITE.id ? REALTIME_VISITS : []}
        subscribe={site === SITE.id ? subscribeRealtime : undefined}
        now={NOW}
        clock={realtimeClock}
        favicon={mockFavicon}
        liveState={site === SITE.id ? "connected" : "connecting"}
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card className="gap-3 px-4 py-4">
          <h3 className="text-sm font-medium">Countries, last 30 minutes</h3>
          <WorldMap
            data={[...countries].map(([country, value]) => ({
              country,
              value,
            }))}
            labels={{ metric: "hits" }}
          />
        </Card>
        <BreakdownTable
          title="Last 30 minutes"
          tabs={[
            {
              dimension: "referrer",
              label: "Referrers",
              countLabel: "Hits",
              rows: [...referrers].map(([value, count]) => ({ value, count })),
            },
            {
              dimension: "country",
              label: "Countries",
              countLabel: "Hits",
              rows: [...countries].map(([value, count]) => ({
                value,
                label: countryName(value),
                count,
              })),
            },
          ]}
          favicon={mockFavicon}
        />
      </div>
    </MockConsole>
  )
}
