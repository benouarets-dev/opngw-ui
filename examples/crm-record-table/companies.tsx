"use client"

import * as React from "react"

import { CrmRecordTable } from "@/components/opngw/crm-record-table"
import {
  COMPANY_PROPERTIES,
  COMPANY_ROWS,
  COMPANY_VIEWS,
  NOW,
  USERS,
} from "@/examples/crm"

/** Companies, compact density, euros; views keep their changes locally (no `onViewsChange`). */
export default function CrmRecordTableCompanies() {
  const [rows, setRows] = React.useState(COMPANY_ROWS)
  return (
    <CrmRecordTable
      className="w-full"
      objectType="company"
      properties={COMPANY_PROPERTIES}
      primaryKey="name"
      emailKey="domain"
      rows={rows}
      views={COMPANY_VIEWS}
      onCellChange={(id, key, value) =>
        setRows((l) =>
          l.map((r) =>
            r.id === id ? { ...r, values: { ...r.values, [key]: value } } : r
          )
        )
      }
      users={USERS}
      now={NOW}
      density="compact"
      pageSize={15}
      locale="de-DE"
      currency="EUR"
    />
  )
}
