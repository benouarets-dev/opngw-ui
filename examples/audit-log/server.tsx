import Link from "@/examples/client-link"

import { AuditLog } from "@/components/opngw/audit-log"

import { auditEvents } from "../page-kit"

const PAGE = 8

/**
 * Server-first: a Server Component page reads `?q=&actor=&action=&result=&page=` from its
 * `searchParams`, loads one page and passes plain data. The filters are a GET form to the page
 * (`filterHref`), previous/next are links (`pageHref` with `{page}`), and the selects list every
 * actor and action (`actors`, `actions`) although the page holds only eight events.
 */
export default function AuditLogServer() {
  // What the page would read from `searchParams`.
  const filters = { query: "", actor: "", action: "", result: "" } as const
  const page = 2
  const matching = auditEvents
  const actions = [
    ...new Map(auditEvents.map((e) => [e.action, e.summary])),
  ].map(([value, label]) => ({ value, label }))
  return (
    <AuditLog
      className="w-full"
      events={matching.slice((page - 1) * PAGE, page * PAGE)}
      total={matching.length}
      page={page}
      pageSize={PAGE}
      filters={filters}
      filterHref=""
      params={{ tab: "audit" }}
      pageHref="?tab=audit&page={page}"
      actors={[...new Set(auditEvents.map((e) => e.actor))].sort()}
      actions={actions}
      exportHref="data:text/csv;charset=utf-8,id%2Cat%2Cactor%2Caction%0A"
      linkAs={Link}
    />
  )
}
