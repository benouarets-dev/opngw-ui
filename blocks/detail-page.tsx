"use client"

import { GlobeIcon, RotateCcwIcon } from "lucide-react"

import { CopyValue } from "@/components/opngw/copy-button"
import { DangerZone } from "@/components/opngw/danger-zone"
import { DetailList } from "@/components/opngw/detail-list"
import { LinkTabs } from "@/components/opngw/link-tabs"
import { MetricCell } from "@/components/opngw/metric-cell"
import { MetricStrip } from "@/components/opngw/metric-strip"
import { PageHeader } from "@/components/opngw/page-header"
import { SectionCard } from "@/components/opngw/section-card"
import { SettingsRows } from "@/components/opngw/settings-rows"
import { StatusBadge } from "@/components/opngw/status-badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { hourLabel, hours, number } from "@/examples/data"

import { BASE, MockConsole, MockLink } from "./mock"

const DEPLOYMENTS = [
  {
    id: "dpl_8f2k1c",
    commit: "Add checkout retry",
    when: "2 hours ago",
    tone: "success",
    state: "Live",
  },
  {
    id: "dpl_7d1a9e",
    commit: "Bump dependencies",
    when: "yesterday",
    tone: "neutral",
    state: "Superseded",
  },
  {
    id: "dpl_6c0b8f",
    commit: "Fix cart totals",
    when: "3 days ago",
    tone: "danger",
    state: "Failed",
  },
] as const

/** The detail page of an application: header with facts, tabs, metrics, deployments, details and danger zone. */
export default function DetailPageBlock() {
  return (
    <MockConsole pathname={`${BASE}/applications/shop`}>
      <PageHeader
        title="shop"
        badge={<StatusBadge tone="success">Live</StatusBadge>}
        description="Next.js storefront of Acme."
        meta={
          <>
            <span className="inline-flex items-center gap-1.5">
              <GlobeIcon className="size-3.5" /> shop.acme.example
            </span>
            <span>production</span>
            <CopyValue value="app_8f2k1c9d" label="Copy ID" copied={false} />
          </>
        }
      >
        <Button variant="outline">
          <RotateCcwIcon data-icon="inline-start" />
          Redeploy
        </Button>
        <Button>Visit</Button>
      </PageHeader>
      <LinkTabs
        value="overview"
        label="Application"
        linkAs={MockLink}
        tabs={[
          { value: "overview", label: "Overview", href: "#" },
          { value: "deployments", label: "Deployments", href: "#", badge: 3 },
          { value: "logs", label: "Logs", href: "#" },
          { value: "domains", label: "Domains", href: "#", badge: 2 },
          { value: "settings", label: "Settings", href: "#" },
        ]}
      />
      <MetricStrip title="Traffic" period="Last 24 hours">
        <MetricCell
          label="Requests"
          value={number.format(hours.reduce((s, h) => s + h.requests, 0))}
          points={hours.map((h) => ({
            label: hourLabel(h.at),
            value: h.requests,
          }))}
        />
        <MetricCell
          label="p95 latency"
          value="182 ms"
          points={hours.map((h) => ({ label: hourLabel(h.at), value: h.p95 }))}
        />
        <MetricCell
          label="Cold starts"
          value="–"
          points={hours.map((h) => ({ label: hourLabel(h.at), value: null }))}
        />
      </MetricStrip>
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-6">
          <SectionCard
            title="Deployments"
            href="#"
            hrefLabel="All deployments"
            linkAs={MockLink}
            flush
          >
            <ul className="divide-y text-sm">
              {DEPLOYMENTS.map((d) => (
                <li
                  key={d.id}
                  className="flex items-center justify-between gap-4 px-4 py-3"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{d.commit}</span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {d.id} · {d.when}
                    </span>
                  </span>
                  <StatusBadge tone={d.tone}>{d.state}</StatusBadge>
                </li>
              ))}
            </ul>
          </SectionCard>
          <SettingsRows
            title="Runtime"
            rows={[
              {
                label: "Scale to zero",
                description: "Sleep after 15 minutes without requests.",
                control: <Switch defaultChecked aria-label="Scale to zero" />,
              },
              {
                label: "Preview deployments",
                description: "One environment per pull request.",
                control: (
                  <Switch defaultChecked aria-label="Preview deployments" />
                ),
              },
            ]}
          />
          <DangerZone
            title="Danger zone"
            rows={[
              {
                title: "Delete application",
                description: "Removes shop, its deployments, domains and logs.",
                action: <Button variant="destructive">Delete</Button>,
              },
            ]}
          />
        </div>
        <div className="flex flex-col gap-6">
          <DetailList
            title="Details"
            rows
            items={[
              { label: "Image", value: "ghcr.io/acme/shop:1.4.2" },
              { label: "Region", value: "fsn1" },
              { label: "Replicas", value: "3" },
              { label: "CPU", value: "500m" },
              { label: "Memory", value: "512Mi" },
              { label: "Created", value: "Jan 12, 2026" },
            ]}
          />
        </div>
      </div>
    </MockConsole>
  )
}
