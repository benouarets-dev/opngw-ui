"use client"

import { QuoteBuilder } from "@/components/opngw/quote-builder"
import {
  createCustomer,
  deriveSample,
  NUMBER_SERIES,
  PAYMENT_TERMS,
  SAMPLE_INVOICE,
  searchArticles,
  searchCustomers,
  TEXT_TEMPLATES,
} from "@/examples/business"

/**
 * The reference invoice (small business, §19 UStG): every change renders the PDF on the right
 * again; Follow-up documents makes a storno, reminder or dunning letter via `deriveDocument`.
 */
export default function QuoteBuilderDemo() {
  return (
    <div className="p-4">
      <QuoteBuilder
        defaultDraft={SAMPLE_INVOICE}
        onSearchCustomers={searchCustomers}
        onCreateCustomer={createCustomer}
        onSearchArticles={searchArticles}
        onDerive={deriveSample}
        series={NUMBER_SERIES}
        textTemplates={TEXT_TEMPLATES}
        paymentTerms={PAYMENT_TERMS}
        today="2026-12-20"
      />
    </div>
  )
}
