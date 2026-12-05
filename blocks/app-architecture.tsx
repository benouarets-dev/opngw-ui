"use client"

import { ArrowRightIcon, GlobeIcon } from "lucide-react"

import {
  AppDiagram,
  type DiagramSelection,
} from "@/components/opngw/app-diagram"
import { DeploymentBadge } from "@/components/opngw/deployment-status"
import { LinkTabs } from "@/components/opngw/link-tabs"
import { PageHeader } from "@/components/opngw/page-header"
import { Sparkline } from "@/components/opngw/sparkline"
import { Button } from "@/components/ui/button"

import {
  ARCH_BINDINGS,
  ARCH_COMPONENTS,
  ARCH_DOMAINS,
  ARCH_RESOURCES,
  ARCH_ROUTES,
} from "./app-data"
import { BASE, MockConsole, MockLink } from "./mock"

/** The details panel of the focused node: what it is, its metrics and its connections. */
function Details({ node }: { node: DiagramSelection }) {
  const source = node.source
  const metrics =
    source?.type === "component"
      ? source.component.metrics
      : source?.type === "resource"
        ? source.resource.metrics
        : undefined
  return (
    <div className="flex flex-col gap-4 p-3 text-sm">
      {metrics && metrics.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Last hour
          </h3>
          {metrics.map((metric) => (
            <div key={metric.label} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between">
                <span className="text-muted-foreground">{metric.label}</span>
                <span className="font-medium tabular-nums">{metric.value}</span>
              </div>
              {metric.values && (
                <Sparkline
                  values={metric.values}
                  label={metric.label}
                  tone={metric.tone}
                  kind="area"
                  className="h-8 w-full"
                />
              )}
            </div>
          ))}
        </section>
      )}
      {[
        { title: "Receives from", list: node.incoming },
        { title: "Calls", list: node.outgoing },
      ].map(
        ({ title, list }) =>
          list.length > 0 && (
            <section key={title} className="flex flex-col gap-1.5">
              <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {title}
              </h3>
              <ul className="divide-y rounded-md border">
                {list.map((c) => (
                  <li
                    key={`${c.id}:${c.label ?? ""}`}
                    className="flex items-center gap-2 px-2.5 py-1.5"
                  >
                    <span className="min-w-0 flex-1 truncate">{c.name}</span>
                    {c.label && (
                      <code className="truncate font-mono text-xs text-muted-foreground">
                        {c.label}
                      </code>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )
      )}
      {node.column === "component" && (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            render={<MockLink href="#" />}
            nativeButton={false}
          >
            Logs
          </Button>
          <Button size="sm" render={<MockLink href="#" />} nativeButton={false}>
            Open component
            <ArrowRightIcon />
          </Button>
        </div>
      )}
    </div>
  )
}

/** The architecture of an application on a full page: routes, gateway, components and their resources as a graph with live traffic, a minimap and a details panel for the focused node. */
export default function AppArchitectureBlock() {
  return (
    <MockConsole pathname={`${BASE}/applications/shop`}>
      <PageHeader
        title="shop"
        badge={<DeploymentBadge status="rolling_out" label="Rolling out" />}
        description="How requests reach the storefront, API and fulfilment worker, and where their data lives."
        meta={
          <>
            <span className="inline-flex items-center gap-1.5">
              <GlobeIcon className="size-3.5" /> shop.acme.example
            </span>
            <span>production</span>
            <span>3 components · 5 resources</span>
          </>
        }
      >
        <Button variant="outline">Logs</Button>
        <Button>Redeploy</Button>
      </PageHeader>
      <LinkTabs
        value="architecture"
        label="Application"
        linkAs={MockLink}
        tabs={[
          { value: "overview", label: "Overview", href: "#" },
          { value: "architecture", label: "Architecture", href: "#" },
          { value: "deployments", label: "Deployments", href: "#", badge: 3 },
          { value: "logs", label: "Logs", href: "#" },
          { value: "settings", label: "Settings", href: "#" },
        ]}
      />
      <AppDiagram
        domains={ARCH_DOMAINS}
        routes={ARCH_ROUTES}
        components={ARCH_COMPONENTS}
        resources={ARCH_RESOURCES}
        bindings={ARCH_BINDINGS}
        addBindingHref="#"
        linkAs={MockLink}
        panel={false}
        height={640}
        defaultFocus="component:api"
        defaultCollapsed={[
          "domain:shop.acme.example",
          "domain:api.acme.example",
          "gateway",
          ...ARCH_RESOURCES.map((r) => `resource:${r.id}`),
        ]}
        storageKey="block-app-architecture"
        traffic
        minimap
        renderDetails={(node) => <Details node={node} />}
      />
    </MockConsole>
  )
}
