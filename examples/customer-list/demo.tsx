"use client"

import * as React from "react"

import { CustomerList } from "@/components/opngw/customer-list"
import { CURRENCY, LOCALE, SEGMENTS, SHOP_CUSTOMERS } from "@/examples/commerce"

/** Customers with segment tabs, sorting by spend, orders or last order, consent chips and bulk actions. */
export default function CustomerListDemo() {
  const [open, setOpen] = React.useState<string>()
  return (
    <CustomerList
      className="w-full"
      customers={SHOP_CUSTOMERS}
      segments={SEGMENTS}
      selectedId={open}
      onOpen={(c) => setOpen(c.id)}
      onBulkAction={() => undefined}
      pageSize={8}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
