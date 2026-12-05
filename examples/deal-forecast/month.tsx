"use client"

import { DealForecast } from "@/components/opngw/deal-forecast"
import { DEALS, PIPELINES, quota, TODAY, USERS } from "@/examples/crm"

/** By month, summary and reps only, in euros. */
export default function DealForecastMonth() {
  return (
    <DealForecast
      className="w-full"
      deals={DEALS}
      pipelines={PIPELINES}
      users={USERS.slice(0, 7)}
      quotas={(id, period) => quota(id, period)}
      now={TODAY}
      defaultPeriod="month"
      sections={["summary", "reps"]}
      locale="de-DE"
      currency="EUR"
    />
  )
}
