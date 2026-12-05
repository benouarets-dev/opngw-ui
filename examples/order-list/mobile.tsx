"use client"

import { OrderList } from "@/components/opngw/order-list"
import { CURRENCY, LOCALE, ORDERS } from "@/examples/commerce"

/**
 * In a narrow container (a phone, a sidebar) the views become a select next to the search and
 * every order is a card: number, date and total, the customer and item count, then the payment
 * and fulfilment chips. From a container width of 36rem the table comes back.
 */
export default function OrderListMobile() {
  return (
    <OrderList
      className="w-full max-w-sm"
      orders={ORDERS}
      pageSize={5}
      hrefFor={(o) => `#${o.id}`}
      onBulkAction={() => {}}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
