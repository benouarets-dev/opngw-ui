"use client"

import * as React from "react"

import { type Lead, LeadList } from "@/components/opngw/lead-scoring"
import {
  LEADS,
  NOW,
  PIPELINES,
  SCORE_FIELDS,
  SCORE_RULES,
  USERS,
} from "@/examples/crm"

/** Leads sorted by score; click a score for its explanation. Qualify, assign in bulk, or convert a lead to a contact and deal. */
export default function LeadScoringDemo() {
  const [leads, setLeads] = React.useState<Lead[]>(LEADS)
  return (
    <LeadList
      className="w-full"
      leads={leads}
      rules={SCORE_RULES}
      fields={SCORE_FIELDS}
      users={USERS}
      pipelines={PIPELINES}
      now={NOW}
      onStatusChange={(ids, status) =>
        setLeads((l) =>
          l.map((x) => (ids.includes(x.id) ? { ...x, status } : x))
        )
      }
      onOwnerChange={(ids, ownerId) =>
        setLeads((l) =>
          l.map((x) => (ids.includes(x.id) ? { ...x, ownerId } : x))
        )
      }
      onConvert={(c) =>
        setLeads((l) =>
          l.map((x) => (x.id === c.leadId ? { ...x, status: "converted" } : x))
        )
      }
    />
  )
}
