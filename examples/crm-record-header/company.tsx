"use client"

import * as React from "react"

import { formatMoney, formatNumber } from "@/components/opngw/crm"
import { CrmRecordHeader } from "@/components/opngw/crm-record-header"
import { CURRENCY, FEATURED, LOCALE, USERS } from "@/examples/crm"

/** A company with its logo tile, domain, industry, size and revenue; icon-only actions. */
export default function CrmRecordHeaderCompany() {
  const co = FEATURED.company
  const [owner, setOwner] = React.useState(co.ownerId)
  const [starred, setStarred] = React.useState(true)
  return (
    <CrmRecordHeader
      className="w-full"
      type="company"
      name={co.name}
      email={co.domain}
      subtitle={co.domain}
      lifecycle={co.lifecycle}
      ownerId={owner}
      users={USERS}
      onOwnerChange={setOwner}
      tags={co.tags}
      starred={starred}
      onStarChange={setStarred}
      actionsStyle="icons"
      onEmail={() => {}}
      onCall={() => {}}
      onTask={() => {}}
      properties={[
        { label: "Industry", value: co.industry },
        { label: "Employees", value: formatNumber(co.employees, LOCALE) },
        {
          label: "Annual revenue",
          value: formatMoney(co.revenue ?? 0, {
            locale: LOCALE,
            currency: CURRENCY,
            compact: true,
          }),
        },
        { label: "City", value: `${co.city}, ${co.country}` },
      ]}
    />
  )
}
