"use client"

import * as React from "react"
import { SearchIcon } from "lucide-react"

import { AlertList } from "@/components/opngw/alert-list"
import { DecisionList } from "@/components/opngw/decision-list"
import { IpReputationCard } from "@/components/opngw/ip-reputation"
import { PageHeader } from "@/components/opngw/page-header"
import { isIP, type SecurityDecision } from "@/components/opngw/security-format"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  ALERTS,
  DECISIONS,
  ipReputation,
  NOW,
  securityClock,
  TOP_ATTACKERS,
} from "@/examples/security"

import { BASE, MockConsole } from "./mock"

/**
 * The reputation of one address: look up any IP (validated), see the CTI summary with
 * behaviours, MITRE techniques, classifications, history and blocklists, its alerts here and the
 * decisions on it. "Ban" adds a 24-hour decision that starts counting down at once.
 */
export default function SecurityIpBlock() {
  const [ip, setIp] = React.useState(TOP_ATTACKERS[0]?.ip ?? "192.0.2.1")
  const [query, setQuery] = React.useState(ip)
  const [error, setError] = React.useState<string>()
  const [decisions, setDecisions] =
    React.useState<SecurityDecision[]>(DECISIONS)
  const data = React.useMemo(() => ipReputation(ip), [ip])
  const alerts = ALERTS.filter((a) => a.source.ip === ip)
  const mine = decisions.filter((d) => d.value === ip || d.value === data.range)

  return (
    <MockConsole pathname={`${BASE}/firewall`}>
      <PageHeader
        title="IP reputation"
        description="What the community and this tenant know about an address."
      >
        <form
          noValidate
          className="flex items-start gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const v = query.trim()
            if (!isIP(v)) return setError("Enter an IPv4 or IPv6 address.")
            setError(undefined)
            setIp(v)
          }}
        >
          <div className="flex flex-col gap-1">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="IP address"
              aria-invalid={!!error || undefined}
              className="w-64 font-mono"
            />
            {error && (
              <p role="alert" className="text-xs text-destructive">
                {error}
              </p>
            )}
          </div>
          <Button type="submit" variant="outline">
            <SearchIcon />
            Look up
          </Button>
        </form>
      </PageHeader>
      <IpReputationCard
        data={data}
        onBan={(value) => {
          const at = securityClock()
          setDecisions((d) => [
            {
              id: `dec-ip-${d.length + 1}`,
              type: "ban",
              scope: "ip",
              value,
              origin: "manual",
              scenario: "Banned from the IP reputation page",
              createdAt: at,
              expiresAt: at + 24 * 3_600_000,
              author: "ada@acme.example",
            },
            ...d,
          ])
        }}
        onAllowlist={() => {}}
      />
      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Decisions on this address</h2>
        <DecisionList
          decisions={mine}
          now={securityClock}
          initialNow={NOW}
          onDelete={(ids) =>
            setDecisions((d) => d.filter((x) => !ids.includes(x.id)))
          }
        />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Alerts from this address</h2>
        <AlertList
          alerts={alerts}
          pageSize={10}
          now={securityClock}
          initialNow={NOW}
        />
      </section>
    </MockConsole>
  )
}
