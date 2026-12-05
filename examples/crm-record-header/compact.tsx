"use client"

import { fullName } from "@/components/opngw/crm"
import { CrmRecordHeader } from "@/components/opngw/crm-record-header"
import { CONTACTS, FEATURED } from "@/examples/crm"

/** The compact size: one line for sticky headers, side panels and previews. */
export default function CrmRecordHeaderCompact() {
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)] gap-3">
      {[FEATURED.contact, CONTACTS[5]!].map((c) => (
        <div key={c.id} className="rounded-lg border bg-card p-3">
          <CrmRecordHeader
            size="compact"
            type="person"
            name={fullName(c)}
            email={c.email}
            subtitle={c.title}
            lifecycle={c.lifecycle}
            onEmail={() => {}}
            onCall={() => {}}
            followed
            onFollowChange={() => {}}
          />
        </div>
      ))}
      <div className="rounded-lg border bg-card p-3">
        <CrmRecordHeader
          size="compact"
          type="company"
          name={FEATURED.company.name}
          subtitle={FEATURED.company.domain}
          lifecycle="customer"
          onTask={() => {}}
        />
      </div>
    </div>
  )
}
