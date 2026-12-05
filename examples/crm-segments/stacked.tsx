"use client"

import { CrmSegments } from "@/components/opngw/crm-segments"
import {
  COMPANIES,
  COMPANY_PROPERTIES,
  COMPANY_ROWS,
  NOW,
} from "@/examples/crm"
import { matchesFilter } from "@/components/opngw/crm-filter-builder"

/** Companies, property filters only, stacked layout, counted synchronously. */
export default function CrmSegmentsStacked() {
  return (
    <CrmSegments
      className="w-full max-w-3xl"
      layout="stacked"
      showActivity={false}
      properties={COMPANY_PROPERTIES}
      events={[]}
      total={COMPANIES.length}
      defaultSegment={{ kind: "static" }}
      onCount={(s) =>
        COMPANY_ROWS.filter((r) => matchesFilter(r.values, s.filter, NOW))
          .length
      }
    />
  )
}
