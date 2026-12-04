"use client"

import { HardDriveIcon, KeyRoundIcon } from "lucide-react"

import { MetricCell } from "@/components/opngw/metric-cell"
import { MetricStrip } from "@/components/opngw/metric-strip"
import { NewButton } from "@/components/opngw/new-button"
import { PageHeader } from "@/components/opngw/page-header"
import { ResourceCard, ResourceGrid } from "@/components/opngw/resource-grid"
import { StatusDot } from "@/components/opngw/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { hourLabel, hours } from "@/examples/data"

import { BASE, MockConsole, MockLink } from "./mock"

const BUCKETS = [
  {
    name: "shop-assets",
    objects: "12,480",
    size: "3.2 GB",
    access: "Public read",
    bound: "shop",
  },
  {
    name: "invoices",
    objects: "48,102",
    size: "18.7 GB",
    access: "Private",
    bound: "api",
  },
  {
    name: "backups",
    objects: "731",
    size: "142 GB",
    access: "Private",
    versioning: true,
  },
  { name: "uploads-staging", objects: "0", size: "0 B", access: "Private" },
]

/** The buckets of a tenant: usage over time and every bucket with its objects, size and access. */
export default function StorageBucketsBlock() {
  return (
    <MockConsole pathname={`${BASE}/storage`}>
      <PageHeader
        title="Buckets"
        description="S3-compatible object storage of this tenant. Applications get a bucket through a binding."
      >
        <Button
          variant="outline"
          nativeButton={false}
          render={<MockLink href={`${BASE}/storage/keys`} />}
        >
          <KeyRoundIcon data-icon="inline-start" />
          Access keys
        </Button>
        <NewButton href="#" linkAs={MockLink}>
          New bucket
        </NewButton>
      </PageHeader>
      <MetricStrip title="Usage" period="Last 24 hours">
        <MetricCell
          label="Stored"
          value="163.9 GB"
          hint="of 500 GB"
          delta={{ text: "1.2 %", direction: "up", good: true }}
        />
        <MetricCell label="Objects" value="61,313" />
        <MetricCell
          label="Requests"
          value="84,210"
          points={hours.map((h) => ({
            label: hourLabel(h.at),
            value: Math.round(h.requests * 0.12),
          }))}
        />
        <MetricCell
          label="Egress"
          value="12.4 GB"
          points={hours.map((h) => ({ label: hourLabel(h.at), value: h.p95 }))}
        />
      </MetricStrip>
      <div className="text-sm">
        <ResourceGrid>
          {BUCKETS.map((b) => (
            <ResourceCard
              key={b.name}
              href="#"
              linkAs={MockLink}
              icon={HardDriveIcon}
              title={b.name}
              status={<StatusDot tone="success" />}
              meta={`${b.objects} objects · ${b.size}`}
              footer={b.bound ? `Bound to ${b.bound}` : "Not bound"}
            >
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="outline" className="font-normal">
                  {b.access}
                </Badge>
                {b.versioning && (
                  <Badge variant="secondary" className="font-normal">
                    Versioning
                  </Badge>
                )}
              </div>
            </ResourceCard>
          ))}
        </ResourceGrid>
      </div>
    </MockConsole>
  )
}
