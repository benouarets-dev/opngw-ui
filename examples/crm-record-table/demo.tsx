"use client"

import * as React from "react"

import {
  CrmRecordTable,
  type RecordRow,
  type SavedView,
} from "@/components/opngw/crm-record-table"
import {
  COMPANY_RELATIONS,
  CONTACT_PROPERTIES,
  CONTACT_ROWS,
  CONTACT_VIEWS,
  NOW,
  USERS,
} from "@/examples/crm"

/**
 * 600 contacts with saved views (tabs), search, AND / OR filters, sort, group by, columns, inline
 * editing (double-click or Enter on a cell), bulk edit / assign / delete, paging, and the table,
 * board and list layouts.
 */
export default function CrmRecordTableDemo() {
  const [rows, setRows] = React.useState<RecordRow[]>(CONTACT_ROWS)
  const [views, setViews] = React.useState<SavedView[]>(CONTACT_VIEWS)
  const set = (ids: string[], key: string, value: unknown) =>
    setRows((list) =>
      list.map((r) =>
        ids.includes(r.id) ? { ...r, values: { ...r.values, [key]: value } } : r
      )
    )
  return (
    <CrmRecordTable
      className="w-full"
      objectType="person"
      properties={CONTACT_PROPERTIES}
      primaryKey="name"
      subtitleKey="title"
      emailKey="email"
      rows={rows}
      views={views}
      onViewsChange={setViews}
      onCellChange={(id, key, value) => set([id], key, value)}
      onBulkChange={set}
      onDelete={(ids) =>
        setRows((list) => list.filter((r) => !ids.includes(r.id)))
      }
      users={USERS}
      relations={COMPANY_RELATIONS}
      now={NOW}
      onCreate={() => {}}
    />
  )
}
