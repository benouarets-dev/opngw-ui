"use client"

import * as React from "react"

import { PageHeader } from "@/components/opngw/page-header"
import {
  DEFAULT_PAYMENT_METHODS,
  DEFAULT_RECEIPT_CATEGORIES,
  ReceiptScanner,
} from "@/components/opngw/receipt-scanner"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  BOOKED_RECEIPTS,
  mockRecognize,
  RECEIPT_SAMPLES,
} from "@/examples/business"

const label = (
  list: { value: string; label: string }[],
  value: string
): string => list.find((o) => o.value === value)?.label ?? value

/**
 * The receipt inbox: drop, pick or photograph receipts, let the recogniser read them, review the
 * marked fields and book them; booked receipts land in the table below.
 */
export default function ReceiptInboxBlock() {
  const [booked, setBooked] = React.useState(BOOKED_RECEIPTS)
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6">
      <PageHeader
        title="Receipts"
        description="Scan incoming receipts, check what was recognised and book them."
      />
      <ReceiptScanner
        onRecognize={mockRecognize}
        samples={RECEIPT_SAMPLES}
        onSave={async (receipt) => {
          await new Promise((r) => setTimeout(r, 400))
          setBooked((all) => [
            {
              id: receipt.id,
              date: receipt.values.date,
              vendor: receipt.values.vendor,
              category: receipt.values.category,
              total: receipt.values.totalGross,
              paymentMethod: receipt.values.paymentMethod,
            },
            ...all,
          ])
        }}
      />
      <section className="flex flex-col gap-2">
        <h2 className="text-base font-semibold">Booked receipts</h2>
        <div className="rounded-lg border">
          <Table>
            <TableCaption className="sr-only">Booked receipts</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Date</TableHead>
                <TableHead scope="col">Vendor</TableHead>
                <TableHead scope="col">Category</TableHead>
                <TableHead scope="col">Payment</TableHead>
                <TableHead scope="col" className="text-right">
                  Total (EUR)
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {booked.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="tabular-nums">{row.date}</TableCell>
                  <TableCell className="font-medium">{row.vendor}</TableCell>
                  <TableCell>
                    {label(DEFAULT_RECEIPT_CATEGORIES, row.category)}
                  </TableCell>
                  <TableCell>
                    {label(DEFAULT_PAYMENT_METHODS, row.paymentMethod)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {row.total}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </main>
  )
}
