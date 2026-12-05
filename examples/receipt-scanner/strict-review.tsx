"use client"

import { ReceiptScanner } from "@/components/opngw/receipt-scanner"
import { mockRecognize, RECEIPT_SAMPLES } from "@/examples/business"

/**
 * A bakery's own categories and payment methods, images only, at most one page, and a
 * confidence threshold of 0.99, so nearly every recognised field asks for a check.
 */
export default function ReceiptScannerStrictReview() {
  return (
    <ReceiptScanner
      onRecognize={mockRecognize}
      samples={RECEIPT_SAMPLES}
      accept="image/*"
      maxPages={1}
      confidenceThreshold={0.99}
      categories={[
        { value: "flour", label: "Flour and grain" },
        { value: "dairy", label: "Dairy" },
        { value: "packaging", label: "Packaging" },
        { value: "delivery", label: "Delivery van" },
      ]}
      paymentMethods={[
        { value: "card", label: "Company card" },
        { value: "cash", label: "Till cash" },
      ]}
      className="w-full"
    />
  )
}
