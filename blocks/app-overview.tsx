"use client"

import { GlobeIcon } from "lucide-react"

import { AppDiagram } from "@/components/opngw/app-diagram"
import { DeploymentBadge } from "@/components/opngw/deployment-status"
import { LinkTabs } from "@/components/opngw/link-tabs"
import { PageHeader } from "@/components/opngw/page-header"
import { SectionCard } from "@/components/opngw/section-card"
import { Button } from "@/components/ui/button"

import { BINDINGS, COMPONENTS, DOMAINS, ROUTES } from "./app-data"
import { BASE, MockConsole, MockLink } from "./mock"

const DEPLOYMENTS = [
  {
    id: "dpl_9c3e7a",
    commit: "Retry payments on timeout",
    when: "just now",
    status: "rolling_out",
    label: "Rolling out",
  },
  {
    id: "dpl_8f2k1c",
    commit: "Add checkout retry",
    when: "2 hours ago",
    status: "succeeded",
    label: "Succeeded",
  },
  {
    id: "dpl_6c0b8f",
    commit: "Fix cart totals",
    when: "3 days ago",
    status: "failed",
    label: "Failed",
  },
] as const

/** The overview of an application with several components: the diagram of domains, routes, components and bindings, and the latest deployments. */
export default function AppOverviewBlock() {
  return (
    <MockConsole pathname={`${BASE}/applications/shop`}>
      <PageHeader
        title="shop"
        badge={<DeploymentBadge status="rolling_out" label="Rolling out" />}
        description="Storefront, API and order queue of Acme, deployed from acme/shop."
        meta={
          <>
            <span className="inline-flex items-center gap-1.5">
              <GlobeIcon className="size-3.5" /> shop.acme.example
            </span>
            <span>production</span>
            <span>3 components</span>
          </>
        }
      >
        <Button variant="outline">Logs</Button>
        <Button>Redeploy</Button>
      </PageHeader>
      <LinkTabs
        value="overview"
        label="Application"
        linkAs={MockLink}
        tabs={[
          { value: "overview", label: "Overview", href: "#" },
          { value: "deployments", label: "Deployments", href: "#", badge: 3 },
          { value: "logs", label: "Logs", href: "#" },
          { value: "environments", label: "Environments", href: "#", badge: 2 },
          { value: "settings", label: "Settings", href: "#" },
        ]}
      />
      <AppDiagram
        domains={DOMAINS}
        routes={ROUTES}
        components={COMPONENTS}
        bindings={BINDINGS}
        addBindingHref="#"
        linkAs={MockLink}
      />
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
              <DeploymentBadge status={d.status} label={d.label} />
            </li>
          ))}
        </ul>
      </SectionCard>
    </MockConsole>
  )
}
