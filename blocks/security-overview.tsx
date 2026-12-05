"use client"

import { AlertList } from "@/components/opngw/alert-list"
import { AttackMap } from "@/components/opngw/attack-map"
import { PageHeader } from "@/components/opngw/page-header"
import { SecurityOverview } from "@/components/opngw/security-overview"
import {
  ALERTS,
  ATTACK_FLOWS,
  NOW,
  securityClock,
  securityOverview,
  subscribeAttacks,
  TARGET_COUNTRY,
  TOP_ATTACKERS,
} from "@/examples/security"

import { BASE, MockConsole } from "./mock"

const { metrics, timeline, series, threat } = securityOverview()

/**
 * The security home of a tenant, like the CrowdSec console: KPIs of the last 7 days (alerts,
 * active decisions, blocked requests, the top scenario, attacking countries and networks), a
 * 14-day attack timeline stacked by scenario, the threat level, a live attack map with the top
 * attackers and the newest alerts.
 */
export default function SecurityOverviewBlock() {
  return (
    <MockConsole pathname={`${BASE}/firewall`} live>
      <PageHeader
        title="Security"
        description="Alerts, decisions and attacks across gw-fra-1, gw-fra-2 and gw-ams-1 in the last 7 days."
      />
      <SecurityOverview
        metrics={metrics}
        timeline={timeline}
        series={series}
        threat={threat}
      />
      <AttackMap
        flows={ATTACK_FLOWS}
        target={TARGET_COUNTRY}
        attackers={TOP_ATTACKERS}
        subscribe={subscribeAttacks}
        now={securityClock}
        initialNow={NOW}
      />
      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Newest alerts</h2>
        <AlertList
          alerts={ALERTS}
          pageSize={8}
          now={securityClock}
          initialNow={NOW}
        />
      </section>
    </MockConsole>
  )
}
