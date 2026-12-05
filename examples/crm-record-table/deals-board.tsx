"use client"

import * as React from "react"

import { CrmRecordTable } from "@/components/opngw/crm-record-table"
import {
  COMPANY_RELATIONS,
  DEAL_PROPERTIES,
  DEAL_ROWS,
  DEAL_VIEWS,
  NOW,
  USERS,
} from "@/examples/crm"

/** Deals opening on the board view: columns by stage, drag a card (or use its menu) to change the stage. */
export default function CrmRecordTableDealsBoard() {
  const [rows, setRows] = React.useState(DEAL_ROWS)
  return (
    <CrmRecordTable
      className="w-full"
      objectType="deal"
      properties={DEAL_PROPERTIES}
      primaryKey="name"
      rows={rows}
      views={DEAL_VIEWS}
      defaultViewId="board"
      onCellChange={(id, key, value) =>
        setRows((l) =>
          l.map((r) =>
            r.id === id ? { ...r, values: { ...r.values, [key]: value } } : r
          )
        )
      }
      users={USERS}
      relations={COMPANY_RELATIONS}
      now={NOW}
    />
  )
}
