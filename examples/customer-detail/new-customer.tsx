import { CustomerDetail } from "@/components/opngw/customer-detail"

/** A customer who signed up but has not ordered yet: zero KPIs, no orders, pending consent. */
export default function CustomerDetailNewCustomer() {
  return (
    <CustomerDetail
      className="w-full"
      locale="de-DE"
      currency="EUR"
      customer={{
        id: "c-new",
        name: "Lene Haberland",
        email: "lene.haberland@example.com",
        createdAt: "2026-12-04T10:20:00Z",
        ordersCount: 0,
        totalSpent: 0,
        location: "Kassel, DE",
        marketing: { email: "pending", sms: "not_asked" },
        segments: [],
        tags: ["newsletter-signup"],
        addresses: [],
      }}
    />
  )
}
