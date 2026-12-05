"use client"

import { toast } from "sonner"

import { ReturnsManager } from "@/components/opngw/returns-manager"
import { CURRENCY, LOCALE, RETURNS } from "@/examples/commerce"

/** Return requests from approval to resolution: approve RMA-2041, create its label, receive, inspect and exchange; or refund RMA-2038. */
export default function ReturnsManagerDemo() {
  return (
    <ReturnsManager
      className="w-full"
      returns={RETURNS}
      onPrintLabel={(r) =>
        toast(`Return label for ${r.number} sent to the printer`)
      }
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
