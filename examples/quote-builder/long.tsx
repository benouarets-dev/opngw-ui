"use client"

import { QuoteBuilder } from "@/components/opngw/quote-builder"
import { LONG_INVOICE, PAYMENT_TERMS } from "@/examples/business"

/** An invoice with 40 positions and 3 % discount on the total: the PDF breaks onto three pages. */
export default function QuoteBuilderLong() {
  return (
    <div className="p-4">
      <QuoteBuilder defaultDraft={LONG_INVOICE} paymentTerms={PAYMENT_TERMS} />
    </div>
  )
}
