"use client"

import { LifeBuoyIcon } from "lucide-react"
import * as React from "react"

import { LinkTabs } from "@/components/opngw/link-tabs"
import { LiveIndicator } from "@/components/opngw/live-indicator"
import { MetricCell } from "@/components/opngw/metric-cell"
import { MetricStrip } from "@/components/opngw/metric-strip"
import { SiteHeader } from "@/components/opngw/site-header"
import { TicketList } from "@/components/opngw/ticket-list"
import { tickets } from "@/examples/use-cases"

import { MockLink } from "./mock"

/** Switches the filter: the tabs stay on the page instead of navigating. */
const FilterContext = React.createContext<(filter: string) => void>(() => {})

function TabLink({
  href,
  ...props
}: React.ComponentProps<"a"> & { href: string }) {
  const setFilter = React.use(FilterContext)
  return (
    <a
      {...props}
      href="#"
      onClick={(event) => {
        event.preventDefault()
        setFilter(
          new URLSearchParams(href.split("?")[1]).get("filter") ?? "open"
        )
      }}
    />
  )
}

const FILTERS = [
  { value: "open", label: "Open" },
  { value: "mine", label: "Mine" },
  { value: "unassigned", label: "Unassigned" },
  { value: "breached", label: "SLA breached" },
  { value: "all", label: "All" },
]

/**
 * A help desk's inbox: the daily overview (written by a cron job), filter tabs and the ticket
 * list with status, priority, SLA and assignee. The tabs filter the example tickets.
 */
export default function TicketInboxBlock() {
  const [filter, setFilter] = React.useState("open")
  const shown = tickets.filter((t) =>
    filter === "open"
      ? t.status === "open" || t.status === "pending"
      : filter === "mine"
        ? t.assignee === "Ada Brandt"
        : filter === "unassigned"
          ? !t.assignee
          : filter === "breached"
            ? t.sla?.state === "breached"
            : true
  )
  return (
    <FilterContext value={setFilter}>
      <div className="min-h-svh bg-background">
        <SiteHeader
          brand={
            <>
              <LifeBuoyIcon className="size-5" /> Help desk
            </>
          }
          nav={[
            { href: "/inbox", label: "Inbox", current: true },
            { href: "/new", label: "New request" },
          ]}
          actions={<LiveIndicator state="connected" />}
          linkAs={MockLink}
        />
        <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
          <MetricStrip title="Today" period="Daily overview, 07:00 UTC">
            <MetricCell label="Open" value="14" />
            <MetricCell label="New since yesterday" value="6" />
            <MetricCell label="SLA breached" value="1" tone="danger" />
            <MetricCell label="Solved yesterday" value="9" />
          </MetricStrip>
          <LinkTabs
            label="Filter"
            value={filter}
            linkAs={TabLink}
            tabs={FILTERS.map((f) => ({
              value: f.value,
              href: `/inbox?filter=${f.value}`,
              label: f.label,
              badge: f.value === "breached" ? 1 : undefined,
            }))}
          />
          <TicketList tickets={shown} linkAs={MockLink} />
        </main>
      </div>
    </FilterContext>
  )
}
