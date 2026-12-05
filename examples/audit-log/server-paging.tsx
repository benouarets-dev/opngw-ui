"use client"

import * as React from "react"

import { type AuditFilters, AuditLog } from "@/components/opngw/audit-log"

import { auditEvents } from "../page-kit"

const PAGE = 8

/** Controlled paging and filters, as with a server API (the page would live in the URL). */
export default function AuditLogServerPaging() {
  const [page, setPage] = React.useState(1)
  const [filters, setFilters] = React.useState<AuditFilters>({
    query: "",
    actor: "",
    action: "",
    result: "failure",
  })
  // What a server would answer for the page and filters.
  const matching = auditEvents.filter(
    (e) =>
      (!filters.result || e.result === filters.result) &&
      (!filters.actor || e.actor === filters.actor) &&
      (!filters.action || e.action === filters.action) &&
      (!filters.query ||
        e.summary.toLowerCase().includes(filters.query.toLowerCase()))
  )
  return (
    <AuditLog
      className="w-full"
      events={matching.slice((page - 1) * PAGE, page * PAGE)}
      total={matching.length}
      page={page}
      pageSize={PAGE}
      onPageChange={setPage}
      filters={filters}
      onFiltersChange={setFilters}
      locale="de"
      timeZone="Europe/Berlin"
    />
  )
}
