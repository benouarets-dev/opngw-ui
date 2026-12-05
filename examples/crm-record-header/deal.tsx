"use client"

import * as React from "react"

import { formatDate, formatMoney } from "@/components/opngw/crm"
import { CrmRecordHeader } from "@/components/opngw/crm-record-header"
import { CURRENCY, FEATURED, LOCALE, PIPELINES, USERS } from "@/examples/crm"

/** A deal: amount and close date, and the Pipedrive-style stage stepper; click a stage to move the deal. */
export default function CrmRecordHeaderDeal() {
  const d = FEATURED.deal
  const [stage, setStage] = React.useState(d.stageId)
  return (
    <CrmRecordHeader
      className="w-full"
      type="deal"
      name={d.name}
      subtitle={`${formatMoney(d.amount, { locale: LOCALE, currency: CURRENCY })} · closes ${formatDate(d.closeDate, LOCALE)}`}
      pipeline={PIPELINES[0]}
      stageId={stage}
      onStageChange={setStage}
      ownerId={d.ownerId}
      users={USERS}
      onEmail={() => {}}
      onMeeting={() => {}}
      onTask={() => {}}
      actions={[
        { label: "Mark as won", onSelect: () => setStage("nb-won") },
        {
          label: "Mark as lost",
          destructive: true,
          onSelect: () => setStage("nb-lost"),
        },
      ]}
    />
  )
}
