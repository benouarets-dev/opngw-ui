"use client"

import { DownloadIcon } from "lucide-react"

import { FacetSection } from "@/components/opngw/log-facets"
import {
  LogExplorer,
  LogSearch,
  RefreshLink,
} from "@/components/opngw/log-explorer"
import { LogHistogram } from "@/components/opngw/log-histogram"
import {
  PanelFooter,
  TextFilter,
  TimeRangeSection,
} from "@/components/opngw/log-panel"
import { LogFooter, LogTable } from "@/components/opngw/log-table"
import { ToolbarAction } from "@/components/opngw/log-toolbar-action"
import type { Tone } from "@/components/opngw/status-badge"
import { save } from "@/examples/action-form/actions"
import { buckets, END } from "@/examples/data"

import { BASE, MockConsole, MockLink } from "./mock"

const METHODS = ["GET", "GET", "POST", "GET", "PUT", "GET", "DELETE", "GET"]
const PATHS = [
  "/",
  "/api/cart",
  "/api/checkout",
  "/products/42",
  "/api/session",
  "/assets/app.js",
  "/api/cart/7",
  "/search?q=mug",
]
const STATUS = [200, 200, 201, 200, 404, 304, 500, 200, 200, 429, 200, 502]
const time = new Intl.DateTimeFormat("en", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
  timeZone: "UTC",
})

const ROWS = Array.from({ length: 28 }, (_, i) => {
  const status = STATUS[i % STATUS.length]
  const tone: Tone =
    status >= 500 ? "danger" : status >= 400 ? "warning" : "success"
  return {
    key: `r${i}`,
    tone,
    status,
    at: time.format(new Date(END - i * 47_000)),
    method: METHODS[i % METHODS.length],
    path: PATHS[i % PATHS.length],
    host: i % 3 === 0 ? "api.acme.example" : "shop.acme.example",
    ms: 12 + ((i * 37) % 340),
  }
})

const facet = (values: [string, number, boolean?, string?][]) =>
  values.map(([value, count, checked, swatch]) => ({
    value,
    label: value,
    count: String(count),
    href: "#",
    checked: !!checked,
    swatch,
  }))

/** The traffic log as an explorer: filters, toolbar, histogram, the rows and the footer. */
export default function LogExplorerBlock() {
  return (
    <MockConsole pathname={`${BASE}/traffic`} bare>
      <LogExplorer
        className="h-[calc(100svh-3.5rem)]"
        activeFilters={1}
        panel={
          <>
            <TimeRangeSection range="24h" href={() => "#"} linkAs={MockLink} />
            <FacetSection
              title="Status"
              linkAs={MockLink}
              options={facet([
                ["2xx", 812, false, "var(--success)"],
                ["3xx", 64],
                ["4xx", 41, false, "var(--warning)"],
                ["5xx", 9, true, "var(--destructive)"],
              ])}
            />
            <FacetSection
              title="Host"
              linkAs={MockLink}
              options={facet([
                ["shop.acme.example", 604],
                ["api.acme.example", 322],
              ])}
            />
            <FacetSection
              title="Method"
              linkAs={MockLink}
              defaultOpen={false}
              options={facet([
                ["GET", 701],
                ["POST", 140],
                ["PUT", 52],
                ["DELETE", 33],
              ])}
            />
            <TextFilter
              title="Request ID"
              name="request"
              placeholder="req_…"
              clearHref="#"
            />
            <PanelFooter rows="926" clearHref="#" linkAs={MockLink} />
          </>
        }
        toolbar={
          <>
            <LogSearch
              name="q"
              placeholder="Search path, host or request ID…"
            />
            <RefreshLink href="#" linkAs={MockLink} />
            <ToolbarAction
              action={save}
              label="Export"
              icon={<DownloadIcon />}
              success="Export started"
            />
          </>
        }
        histogram={
          <LogHistogram
            buckets={buckets}
            okLabel="Requests"
            errorLabel="Errors"
            label="Requests over time"
          />
        }
        footer={
          <LogFooter shown="28" loaded="926" olderHref="#" linkAs={MockLink} />
        }
      >
        <LogTable
          columns={[
            { label: "Time" },
            { label: "Status", align: "right" },
            { label: "Method" },
            { label: "Host" },
            { label: "Path", className: "max-w-80" },
            { label: "Duration", align: "right" },
          ]}
          rows={ROWS.map((r) => ({
            key: r.key,
            tone: r.tone,
            toneLabel: String(r.status),
            cells: [r.at, r.status, r.method, r.host, r.path, `${r.ms} ms`],
          }))}
        />
      </LogExplorer>
    </MockConsole>
  )
}
