"use client"

import * as React from "react"

import { CrmSegments, type Segment } from "@/components/opngw/crm-segments"
import {
  CONTACT_PROPERTIES,
  CONTACTS,
  countSegment,
  SEGMENT_EVENTS,
  USERS,
} from "@/examples/crm"

/**
 * Build a segment of the 600 contacts: property filters plus "did / did not" activity
 * conditions; the count and sample update live from the (mock) count callback.
 */
export default function CrmSegmentsDemo() {
  const [saved, setSaved] = React.useState<Segment | null>(null)
  return (
    <div className="grid w-full gap-2">
      <CrmSegments
        properties={CONTACT_PROPERTIES}
        events={SEGMENT_EVENTS}
        users={USERS}
        total={CONTACTS.length}
        defaultSegment={{
          name: "Engaged decision makers",
          filter: {
            conjunction: "and",
            groups: [
              {
                id: "g1",
                conjunction: "and",
                conditions: [
                  {
                    id: "c1",
                    key: "lifecycle",
                    operator: "is-any-of",
                    value: ["mql", "sql", "opportunity"],
                  },
                ],
              },
            ],
          },
        }}
        onCount={async (s) => {
          await new Promise((r) => setTimeout(r, 150))
          return countSegment(s)
        }}
        onSave={setSaved}
      />
      {saved && (
        <p role="status" className="text-sm text-muted-foreground">
          Saved “{saved.name}” ({saved.kind}).
        </p>
      )}
    </div>
  )
}
