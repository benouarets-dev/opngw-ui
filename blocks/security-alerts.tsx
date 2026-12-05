"use client"

import * as React from "react"
import { ArrowLeftIcon } from "lucide-react"

import {
  AlertDetail,
  type AlertBanInput,
} from "@/components/opngw/alert-detail"
import { AlertList } from "@/components/opngw/alert-list"
import {
  DecisionList,
  type NewDecisionInput,
} from "@/components/opngw/decision-list"
import { IpReputationCard } from "@/components/opngw/ip-reputation"
import { PageHeader } from "@/components/opngw/page-header"
import type {
  SecurityAlert,
  SecurityDecision,
} from "@/components/opngw/security-format"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  alertDetail,
  ALERTS,
  DECISIONS,
  ipReputation,
  NOW,
  securityClock,
} from "@/examples/security"

import { BASE, MockConsole } from "./mock"

/**
 * Alerts and decisions: the alert list opens an alert in a side sheet with its events, log
 * lines, payload and decisions; "Ban IP" or "Ban range" adds a decision that shows up in the
 * alert and at the top of the decision list with a running countdown. The IP reputation opens
 * from the alert; the decision list adds and bulk-deletes decisions.
 */
export default function SecurityAlertsBlock() {
  const [tab, setTab] = React.useState("alerts")
  const [alerts, setAlerts] = React.useState<SecurityAlert[]>(ALERTS)
  const [decisions, setDecisions] =
    React.useState<SecurityDecision[]>(DECISIONS)
  const [openId, setOpenId] = React.useState<string>()
  const [ip, setIp] = React.useState<string>()
  const open = alerts.find((a) => a.id === openId)
  const detail = React.useMemo(
    () => (open ? alertDetail(open) : undefined),
    [open]
  )

  const add = (
    input: Pick<SecurityDecision, "type" | "scope" | "value" | "scenario"> & {
      duration: number
      alertId?: string
    }
  ) => {
    const at = securityClock()
    setDecisions((d) => [
      {
        id: `dec-new-${d.length + 1}`,
        type: input.type,
        scope: input.scope,
        value: input.value,
        origin: "manual",
        scenario: input.scenario,
        createdAt: at,
        expiresAt: at + input.duration,
        alertId: input.alertId,
        author: "ada@acme.example",
      },
      ...d,
    ])
  }
  const ban = (alert: SecurityAlert, input: AlertBanInput) => {
    add({ type: "ban", ...input, scenario: alert.scenario, alertId: alert.id })
    setAlerts((list) =>
      list.map((a) => (a.id === alert.id ? { ...a, status: "remediated" } : a))
    )
  }

  return (
    <MockConsole pathname={`${BASE}/firewall`}>
      <PageHeader
        title="Alerts & decisions"
        description="Scenarios that fired in the last two weeks and the remediations that are active now."
      />
      <UnderlineTabs value={tab} onValueChange={(v) => setTab(String(v))}>
        <UnderlineTabsList>
          <UnderlineTabsTrigger value="alerts">Alerts</UnderlineTabsTrigger>
          <UnderlineTabsTrigger
            value="decisions"
            count={decisions.filter((d) => d.expiresAt > NOW).length}
          >
            Decisions
          </UnderlineTabsTrigger>
        </UnderlineTabsList>
        <UnderlineTabsContent value="alerts">
          <AlertList
            alerts={alerts}
            pageSize={15}
            selectedId={openId}
            onSelect={(a) => {
              setOpenId(a.id)
              setIp(undefined)
            }}
            now={securityClock}
            initialNow={NOW}
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="decisions">
          <DecisionList
            decisions={decisions}
            pageSize={15}
            now={securityClock}
            initialNow={NOW}
            onDelete={(ids) =>
              setDecisions((d) => d.filter((x) => !ids.includes(x.id)))
            }
            onCreate={(input: NewDecisionInput) =>
              add({ ...input, scenario: input.reason || "Manual decision" })
            }
          />
        </UnderlineTabsContent>
      </UnderlineTabs>
      <Sheet
        open={!!open}
        onOpenChange={(o) => {
          if (!o) setOpenId(undefined)
        }}
      >
        <SheetContent className="w-full overflow-y-auto data-[side=right]:sm:max-w-3xl">
          <SheetHeader>
            <SheetTitle>{ip ? "IP reputation" : "Alert"}</SheetTitle>
            <SheetDescription>
              {ip
                ? "Threat intelligence about the source of this alert."
                : open?.id}
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-4 px-4 pb-6">
            {open && detail && !ip && (
              <AlertDetail
                alert={open}
                events={detail.events}
                logLines={detail.lines}
                payload={detail.payload}
                decisions={decisions.filter(
                  (d) =>
                    d.alertId === open.id ||
                    d.value === open.source.ip ||
                    d.value === open.source.range
                )}
                now={securityClock}
                initialNow={NOW}
                onBan={(input) => ban(open, input)}
                onAllowlist={() =>
                  setAlerts((list) =>
                    list.map((a) =>
                      a.id === open.id ? { ...a, status: "allowlisted" } : a
                    )
                  )
                }
                onDelete={() => {
                  setAlerts((list) => list.filter((a) => a.id !== open.id))
                  setOpenId(undefined)
                }}
                onInspectIp={setIp}
              />
            )}
            {open && ip && (
              <>
                <Button
                  variant="ghost"
                  className="self-start"
                  onClick={() => setIp(undefined)}
                >
                  <ArrowLeftIcon />
                  Back to the alert
                </Button>
                <IpReputationCard
                  data={ipReputation(ip)}
                  onBan={(value) => {
                    ban(open, { scope: "ip", value, duration: 4 * 3_600_000 })
                    setIp(undefined)
                  }}
                  onAllowlist={() => setIp(undefined)}
                />
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </MockConsole>
  )
}
