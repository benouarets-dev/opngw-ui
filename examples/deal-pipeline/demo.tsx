"use client"

import * as React from "react"

import type { CrmDeal } from "@/components/opngw/crm"
import { DealPipeline } from "@/components/opngw/deal-pipeline"
import {
  COMPANIES,
  DEALS,
  LOST_REASONS,
  PIPELINES,
  TODAY,
  USERS,
  WON_REASONS,
} from "@/examples/crm"

/**
 * Three pipelines with stage totals (sum and weighted), rotting markers and detailed cards. Drag
 * a deal to another stage, or onto "Won" / "Lost" for the reason dialog; the card menu does the
 * same with the keyboard.
 */
export default function DealPipelineDemo() {
  const [deals, setDeals] = React.useState<CrmDeal[]>(DEALS)
  const [last, setLast] = React.useState("")
  return (
    <div className="grid w-full gap-2">
      <DealPipeline
        pipelines={PIPELINES}
        deals={deals}
        users={USERS}
        companies={COMPANIES}
        now={TODAY}
        wonReasons={WON_REASONS}
        lostReasons={LOST_REASONS}
        onAdd={() => {}}
        onDealMove={(move) => {
          setDeals((list) =>
            list.map((d) =>
              d.id === move.dealId
                ? {
                    ...d,
                    stageId: move.toStageId,
                    stageEnteredAt: TODAY,
                    reason: move.reason,
                  }
                : d
            )
          )
          setLast(
            move.reason
              ? `${move.dealId} → ${move.toStageId} (${move.reason})`
              : `${move.dealId} → ${move.toStageId}`
          )
        }}
      />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {last}
      </p>
    </div>
  )
}
