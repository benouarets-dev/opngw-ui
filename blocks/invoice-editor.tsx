"use client"

import * as React from "react"

import type { BusinessDocument } from "@/components/opngw/business-document"
import { PageHeader } from "@/components/opngw/page-header"
import { QuoteBuilder } from "@/components/opngw/quote-builder"
import {
  createCustomer,
  deriveSample,
  NUMBER_SERIES,
  PAYMENT_TERMS,
  SAMPLE_INVOICE,
  SAMPLE_INVOICE_MIXED,
  searchArticles,
  searchCustomers,
  TEXT_TEMPLATES,
} from "@/examples/business"

const SAMPLES = {
  reference: SAMPLE_INVOICE,
  mixed: SAMPLE_INVOICE_MIXED,
} as const

/**
 * A sevDesk-style quote and invoice editor: the fictional Lindqvist Digital's invoice under §19
 * UStG, or a two-page invoice with 19 % and 7 % VAT and Skonto. Sections on the left, the live
 * PDF with embedded ZUGFeRD XML on the right; Save, Send (with the PDF bytes) and follow-up
 * documents (storno, reminder, dunning letters) work against mock callbacks.
 */
export default function InvoiceEditorBlock() {
  const [sample, setSample] = React.useState<keyof typeof SAMPLES>("reference")
  const [version, setVersion] = React.useState(0)
  const [draft, setDraft] = React.useState<BusinessDocument>(SAMPLE_INVOICE)
  const [log, setLog] = React.useState<string>()
  const wait = () => new Promise((r) => setTimeout(r, 500))
  return (
    <main className="mx-auto flex w-full max-w-[120rem] flex-col gap-4 px-4 py-6">
      <PageHeader
        title="Quotes and invoices"
        description="Lindqvist Digital · document editor with live PDF preview"
        meta={
          log ? (
            <span role="status" className="text-sm">
              {log}
            </span>
          ) : undefined
        }
      >
        <div
          role="radiogroup"
          aria-label="Sample document"
          className="inline-flex rounded-lg border p-0.5"
        >
          {(
            [
              ["reference", "§19 invoice"],
              ["mixed", "19 % + 7 %, two pages"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={sample === key}
              onClick={() => {
                setSample(key)
                setDraft(SAMPLES[key])
                setVersion((v) => v + 1)
              }}
              className="rounded-md px-3 py-1 text-sm text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring aria-checked:bg-muted aria-checked:font-medium aria-checked:text-foreground"
            >
              {label}
            </button>
          ))}
        </div>
      </PageHeader>
      <QuoteBuilder
        key={version}
        defaultDraft={draft}
        onDraftChange={setDraft}
        onSearchCustomers={searchCustomers}
        onCreateCustomer={createCustomer}
        onSearchArticles={searchArticles}
        series={NUMBER_SERIES}
        textTemplates={TEXT_TEMPLATES}
        paymentTerms={PAYMENT_TERMS}
        today="2026-12-20"
        onSave={async (doc) => {
          await wait()
          setLog(`Saved ${doc.number}.`)
        }}
        onSend={async (doc, pdf) => {
          await wait()
          setDraft({ ...doc, status: "sent" })
          setVersion((v) => v + 1)
          setLog(
            `Sent ${doc.number} to ${doc.recipient.name} (${Math.round(pdf.length / 1024)} KB PDF with ZUGFeRD XML).`
          )
        }}
        onDerive={async (doc, kind) => {
          const next = await deriveSample(doc, kind)
          setLog(`${doc.number} → ${next.number}.`)
          return next
        }}
        onRecurringChange={(settings) =>
          setLog(
            settings
              ? `Recurring: ${settings.interval}, next on ${settings.nextDate}.`
              : "Recurring invoice turned off."
          )
        }
      />
    </main>
  )
}
