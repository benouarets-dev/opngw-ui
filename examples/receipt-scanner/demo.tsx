"use client"

import * as React from "react"

import {
  ReceiptScanner,
  type SavedReceipt,
} from "@/components/opngw/receipt-scanner"
import { mockRecognize, RECEIPT_SAMPLES } from "@/examples/business"

/**
 * Load the sample receipt (or drop your own image or PDF): the mock recogniser marks the fields
 * on it, the category and IBAN need a check. Crop, rotate and the Scan filter keep the boxes on
 * their fields.
 */
export default function ReceiptScannerDemo() {
  const [saved, setSaved] = React.useState<SavedReceipt[]>([])
  return (
    <div className="flex w-full flex-col gap-3">
      <ReceiptScanner
        onRecognize={mockRecognize}
        onSave={(receipt) => setSaved((all) => [...all, receipt])}
        samples={RECEIPT_SAMPLES}
      />
      {saved.length > 0 && (
        <p role="status" className="text-sm text-muted-foreground">
          Saved:{" "}
          {saved
            .map((r) => `${r.values.vendor} (${r.values.totalGross} €)`)
            .join(", ")}
        </p>
      )}
    </div>
  )
}
