"use client"

import { FacetSection } from "@/components/opngw/log-facets"
import {
  LogExplorer,
  LogSearch,
  RefreshLink,
} from "@/components/opngw/log-explorer"
import {
  PanelFooter,
  TextFilter,
  TimeRangeSection,
} from "@/components/opngw/log-panel"
import { LogFooter, LogTable } from "@/components/opngw/log-table"
import { BASE, MockConsole, MockLink } from "@/blocks/mock"

/**
 * Filters that match nothing: a request ID and the 5xx facet over the last hour, no
 * histogram, and the table's "no match" state with a link that clears the filters.
 */
export default function LogExplorerNoMatch() {
  return (
    <MockConsole pathname={`${BASE}/traffic`} bare>
      <LogExplorer
        className="h-[calc(100svh-3.5rem)]"
        panel={
          <>
            <TimeRangeSection range="1h" href={() => "#"} linkAs={MockLink} />
            <FacetSection
              title="Status"
              linkAs={MockLink}
              options={[
                {
                  value: "2xx",
                  label: "2xx",
                  count: "0",
                  href: "#",
                  checked: false,
                },
                {
                  value: "5xx",
                  label: "5xx",
                  count: "0",
                  href: "#",
                  checked: true,
                  swatch: "var(--destructive)",
                },
              ]}
            />
            <TextFilter
              title="Request ID"
              name="request"
              value="req_7Hq2mZ"
              placeholder="req_…"
              clearHref="#"
              linkAs={MockLink}
            />
            <PanelFooter rows="0" clearHref="#" linkAs={MockLink} />
          </>
        }
        toolbar={
          <>
            <LogSearch name="q" value="checkout" placeholder="Search…" />
            <RefreshLink href="#" linkAs={MockLink} />
          </>
        }
        footer={<LogFooter shown="0" rangeEnd linkAs={MockLink} />}
      >
        <LogTable
          columns={[
            { label: "Time" },
            { label: "Status", align: "right" },
            { label: "Path" },
          ]}
          rows={[]}
          clearHref="#"
          linkAs={MockLink}
        />
      </LogExplorer>
    </MockConsole>
  )
}
