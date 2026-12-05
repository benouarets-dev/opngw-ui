"use client"

import { CustomerSiteCard } from "@/components/opngw/customer-site-card"
import { customers, jobs } from "@/examples/trades"

const customer = customers[0]!
const site = jobs[4]!.site

/** A property manager's building with access notes, an OpenStreetMap link and its job history. */
export default function CustomerSiteCardDemo() {
  return (
    <CustomerSiteCard
      customer={customer}
      site={site}
      siteName="Rear building, cellar and staircase 3"
      access={{
        keyBox: "Box at the yard gate, code 4711",
        parking: "Two spots in the yard; loading zone in front of no. 112",
        access: "Through the yard, cellar door on the left",
        notes: "Caretaker Mr. Simic: +49 30 5550 1299",
      }}
      jobs={jobs.filter((j) => j.customer.id === customer.id)}
      onOpenJob={() => {}}
      className="w-full max-w-xl"
    />
  )
}
