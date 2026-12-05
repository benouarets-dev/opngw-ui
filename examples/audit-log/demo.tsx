"use client"

import { AuditLog } from "@/components/opngw/audit-log"

import { auditEvents } from "../page-kit"

/** The audit log with filters, day groups, expandable rows, paging and CSV export. */
export default function AuditLogDemo() {
  return (
    <AuditLog
      className="w-full"
      events={auditEvents.map((e) => ({
        ...e,
        details: {
          "User agent": "Mozilla/5.0 (Macintosh)",
          Region: "eu-central",
        },
      }))}
      pageSize={12}
      onExport={() => {}}
    />
  )
}
