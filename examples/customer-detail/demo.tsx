"use client"

import { CustomerDetail } from "@/components/opngw/customer-detail"
import {
  CURRENCY,
  demoNow,
  LOCALE,
  ORDERS,
  SEGMENTS,
  SHOP_CUSTOMERS,
} from "@/examples/commerce"

const customer = SHOP_CUSTOMERS[0]!

/** One customer: KPIs with a predicted lifetime value, orders, marketing consent, addresses, tags and notes. */
export default function CustomerDetailDemo() {
  return (
    <CustomerDetail
      className="w-full"
      customer={customer}
      orders={ORDERS.filter((o) => o.customer.id === customer.id)}
      segments={SEGMENTS}
      predictedLtv={Math.round(customer.totalSpent * 1.8)}
      orderHref={(o) => `#${o.id}`}
      now={demoNow}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
