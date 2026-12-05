"use client"

import * as React from "react"

import type { CrmDeal } from "@/components/opngw/crm"
import { DealForecast } from "@/components/opngw/deal-forecast"
import { DEALS, PIPELINES, quota, TODAY, USERS } from "@/examples/crm"

/** The quarter forecast: categories against the quota, reps, the chart, and the deals of a category with the category picker (click a category above). */
export default function DealForecastDemo() {
  const [deals, setDeals] = React.useState<CrmDeal[]>(DEALS)
  return (
    <DealForecast
      className="w-full"
      deals={deals}
      pipelines={PIPELINES}
      users={USERS.slice(0, 7)}
      quotas={(id, period) => quota(id, period)}
      now={TODAY}
      onForecastChange={(id, forecast) =>
        setDeals((l) => l.map((d) => (d.id === id ? { ...d, forecast } : d)))
      }
    />
  )
}
