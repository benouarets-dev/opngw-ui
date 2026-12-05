"use client"

import * as React from "react"

import type { BusinessDocument } from "@/components/opngw/business-document"
import {
  BusinessDocumentList,
  type DocumentListTab,
} from "@/components/opngw/business-document-list"
import { PageHeader } from "@/components/opngw/page-header"
import { SAMPLE_DOCUMENTS } from "@/examples/business"

/**
 * The invoices overview: tabs by status with counts, customer and period filters, sums, and bulk
 * actions; Mark paid books the open amount as a payment so the rows move to Paid.
 */
export default function InvoicesOverviewBlock() {
  const [documents, setDocuments] =
    React.useState<BusinessDocument[]>(SAMPLE_DOCUMENTS)
  const [tab, setTab] = React.useState<DocumentListTab>("open")
  const [log, setLog] = React.useState<string>()
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6">
      <PageHeader
        title="Invoices"
        description="Lindqvist Digital · as of 20.12.2026"
        meta={log ? <span role="status">{log}</span> : undefined}
      />
      <BusinessDocumentList
        documents={documents}
        today="2026-12-20"
        tab={tab}
        onTabChange={setTab}
        onOpen={(doc) => setLog(`Open ${doc.number}.`)}
        onBulkAction={async (action, docs) => {
          await new Promise((r) => setTimeout(r, 400))
          const numbers = new Set(docs.map((d) => d.number))
          if (action === "mark-paid") {
            const { documentAmounts } =
              await import("@/components/opngw/business-document")
            setDocuments((all) =>
              all.map((d) => {
                if (!numbers.has(d.number)) return d
                const due = documentAmounts(d).due
                const paid = (d.payments ?? []).reduce(
                  (s, p) => s + p.amount,
                  0
                )
                return {
                  ...d,
                  payments: [
                    ...(d.payments ?? []),
                    {
                      id: `${d.number}-paid`,
                      date: "2026-12-20",
                      amount: due - paid,
                    },
                  ],
                }
              })
            )
          }
          if (action === "send") {
            setDocuments((all) =>
              all.map((d) =>
                numbers.has(d.number) && d.status === "draft"
                  ? { ...d, status: "sent" }
                  : d
              )
            )
          }
          setLog(`${action}: ${docs.map((d) => d.number).join(", ")}`)
        }}
      />
    </main>
  )
}
