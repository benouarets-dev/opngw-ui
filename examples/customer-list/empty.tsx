import { CustomerList } from "@/components/opngw/customer-list"

/** A new shop without customers: the table explains when they appear. */
export default function CustomerListEmpty() {
  return (
    <CustomerList
      className="w-full"
      customers={[]}
      locale="de-DE"
      currency="EUR"
    />
  )
}
