"use client"

import { BusinessDocumentList } from "@/components/opngw/business-document-list"
import { SAMPLE_DOCUMENTS } from "@/examples/business"

/** Invoices on 20.12.2026: drafts, open, partly paid, overdue and paid ones, with sums. */
export default function BusinessDocumentListDemo() {
  return (
    <BusinessDocumentList
      documents={SAMPLE_DOCUMENTS}
      today="2026-12-20"
      defaultTab="all"
      onBulkAction={async () => {
        await new Promise((r) => setTimeout(r, 400))
      }}
      className="w-full"
    />
  )
}
