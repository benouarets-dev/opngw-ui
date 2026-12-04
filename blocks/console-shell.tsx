"use client"

import { MetricCell } from "@/components/opngw/metric-cell"
import { MetricStrip } from "@/components/opngw/metric-strip"
import { PageHeader } from "@/components/opngw/page-header"
import { SectionCard } from "@/components/opngw/section-card"
import { StatusBadge } from "@/components/opngw/status-badge"
import { TopListCard } from "@/components/opngw/top-list"
import { Button } from "@/components/ui/button"
import { hourLabel, hours, number, routes } from "@/examples/data"

import { BASE, MockConsole, MockLink } from "./mock"

const APPS = [
  { name: "shop", host: "shop.acme.example", tone: "success", state: "Live" },
  { name: "api", host: "api.acme.example", tone: "success", state: "Live" },
  {
    name: "admin",
    host: "admin.acme.example",
    tone: "warning",
    state: "Building",
  },
] as const

/** The tenant overview inside the full console frame: sidebar, top bar, metrics and sections. */
export default function ConsoleShellBlock() {
  const requests = hours.reduce((sum, h) => sum + h.requests, 0)
  const errors = hours.reduce((sum, h) => sum + h.errors, 0)
  return (
    <MockConsole pathname={BASE}>
      <PageHeader
        title="Production"
        description="Applications, data and traffic of the Acme production tenant."
      >
        <Button variant="outline">Invite</Button>
        <Button>New application</Button>
      </PageHeader>
      <MetricStrip
        title="Traffic"
        period="Last 24 hours"
        href="#"
        hrefLabel="Open traffic"
        link={<MockLink href={`${BASE}/traffic`} />}
      >
        <MetricCell
          label="Requests"
          value={number.format(requests)}
          delta={{ text: "12 %", direction: "up", good: true }}
          points={hours.map((h) => ({
            label: hourLabel(h.at),
            value: h.requests,
            display: number.format(h.requests),
          }))}
        />
        <MetricCell
          label="Server errors"
          value={number.format(errors)}
          tone="danger"
          delta={{ text: "4 %", direction: "up", good: false }}
          points={hours.map((h) => ({
            label: hourLabel(h.at),
            value: h.errors,
          }))}
        />
        <MetricCell
          label="p95 latency"
          value="182 ms"
          delta={{ text: "8 %", direction: "down", good: true }}
          points={hours.map((h) => ({
            label: hourLabel(h.at),
            value: h.p95,
            display: `${h.p95} ms`,
          }))}
        />
        <MetricCell label="Availability" value="99.92 %" tone="success" />
      </MetricStrip>
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title="Applications"
          description="3 of 12 running"
          href="#"
          hrefLabel="All applications"
          linkAs={MockLink}
          flush
        >
          <ul className="divide-y text-sm">
            {APPS.map((app) => (
              <li
                key={app.name}
                className="flex items-center justify-between gap-4 px-4 py-3"
              >
                <span className="flex flex-col">
                  <span className="font-medium">{app.name}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {app.host}
                  </span>
                </span>
                <StatusBadge tone={app.tone} pulse={app.tone === "warning"}>
                  {app.state}
                </StatusBadge>
              </li>
            ))}
          </ul>
        </SectionCard>
        <TopListCard
          title="Busiest routes"
          linkAs={MockLink}
          rows={routes.map((r) => ({
            key: r.key,
            label: r.key,
            value: r.rps,
            display: `${number.format(r.rps)}/s`,
            aside: `${number.format(r.error_rate * 100)} %`,
            tone:
              r.error_rate > 0.05
                ? "danger"
                : r.error_rate > 0.01
                  ? "warning"
                  : "default",
            href: "#",
          }))}
          footer="Requests per second over the last five minutes."
        />
      </div>
    </MockConsole>
  )
}
