"use client"

import { GitMergeIcon, PlusIcon, UploadIcon, UsersIcon } from "lucide-react"
import * as React from "react"

import { CrmImport } from "@/components/opngw/crm-import"
import {
  CrmRecordTable,
  type RecordRow,
  type SavedView,
} from "@/components/opngw/crm-record-table"
import {
  DuplicateList,
  DuplicateMerge,
} from "@/components/opngw/duplicate-merge"
import { PageHeader } from "@/components/opngw/page-header"
import { Button } from "@/components/ui/button"
import {
  COMPANY_RELATIONS,
  CONTACT_PROPERTIES,
  CONTACT_ROWS,
  CONTACT_VIEWS,
  CrmFrame,
  DUPLICATE_CANDIDATES,
  DUPLICATES,
  EXISTING_CONTACT_KEYS,
  IMPORT_PROPERTIES,
  IMPORT_SAMPLE,
  NOW,
  USERS,
} from "@/examples/crm"

/**
 * The contacts index of a CRM: 600 contacts in the record table with saved views, filters, inline
 * editing and bulk actions; the CSV import wizard and the duplicate queue with the merge view
 * switch in place of the table.
 */
export default function CrmContactsBlock() {
  const [rows, setRows] = React.useState<RecordRow[]>(CONTACT_ROWS)
  const [views, setViews] = React.useState<SavedView[]>(CONTACT_VIEWS)
  const [mode, setMode] = React.useState<
    "list" | "import" | "duplicates" | "merge"
  >("list")
  const [candidates, setCandidates] = React.useState(DUPLICATE_CANDIDATES)
  const set = (ids: string[], key: string, value: unknown) =>
    setRows((list) =>
      list.map((r) =>
        ids.includes(r.id) ? { ...r, values: { ...r.values, [key]: value } } : r
      )
    )
  return (
    <CrmFrame current="Contacts">
      <PageHeader
        title="Contacts"
        description={`${rows.length} people across ${new Set(rows.map((r) => r.values.company)).size} companies`}
      >
        <Button
          variant={
            mode === "duplicates" || mode === "merge" ? "secondary" : "outline"
          }
          onClick={() => setMode(mode === "duplicates" ? "list" : "duplicates")}
        >
          <GitMergeIcon />
          Duplicates
          <span className="rounded-full bg-warning/15 px-1.5 text-xs text-warning tabular-nums">
            {candidates.length}
          </span>
        </Button>
        <Button
          variant={mode === "import" ? "secondary" : "outline"}
          onClick={() => setMode(mode === "import" ? "list" : "import")}
        >
          <UploadIcon />
          Import
        </Button>
        <Button onClick={() => setMode("list")}>
          <PlusIcon />
          New contact
        </Button>
      </PageHeader>
      {mode !== "list" && (
        <Button
          variant="ghost"
          size="sm"
          className="w-fit"
          onClick={() => setMode("list")}
        >
          <UsersIcon />
          Back to all contacts
        </Button>
      )}
      {mode === "list" && (
        <CrmRecordTable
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
        />
      )}
      {mode === "import" && (
        <CrmImport
          properties={IMPORT_PROPERTIES}
          dedupeKeys={[{ key: "email", label: "Email address" }]}
          existing={EXISTING_CONTACT_KEYS}
          sample={IMPORT_SAMPLE}
          onImport={(req) => {
            const added = req.records
              .filter(
                (r) => !EXISTING_CONTACT_KEYS.some((e) => e.email === r.email)
              )
              .map((r, i) => ({
                id: `imp-${rows.length + i}`,
                values: {
                  name: `${r.firstName ?? ""} ${r.lastName ?? ""}`.trim(),
                  email: r.email,
                  phone: r.phone,
                  title: r.title,
                  lifecycle: r.lifecycle ?? "lead",
                  owner: "u-1",
                  source: "Event",
                  score: 30,
                },
              }))
            setRows((list) => [...added, ...list])
            return {
              created: added.length,
              updated: req.onDuplicate === "update" ? req.duplicates : 0,
              skipped: req.onDuplicate === "skip" ? req.duplicates : 0,
              errors: [],
            }
          }}
        />
      )}
      {mode === "duplicates" && (
        <DuplicateList
          type="person"
          candidates={candidates}
          onReview={() => setMode("merge")}
          onDismiss={(id) => setCandidates((l) => l.filter((c) => c.id !== id))}
        />
      )}
      {mode === "merge" && (
        <DuplicateMerge
          type="person"
          records={DUPLICATES}
          properties={CONTACT_PROPERTIES.filter((p) => !p.hidden)}
          users={USERS}
          onCancel={() => setMode("duplicates")}
          onMerge={(result) => {
            setRows((list) =>
              list
                .filter((r) => !result.mergedIds.includes(r.id))
                .map((r) =>
                  r.id === result.primaryId
                    ? { ...r, values: { ...r.values, ...result.values } }
                    : r
                )
            )
            setCandidates((l) => l.filter((c) => c.id !== "dup-1"))
            setMode("list")
          }}
        />
      )}
    </CrmFrame>
  )
}
