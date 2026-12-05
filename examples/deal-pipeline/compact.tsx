"use client"

import * as React from "react"

import { DealPipeline } from "@/components/opngw/deal-pipeline"
import {
  DEALS,
  LOST_REASONS,
  PIPELINES,
  TODAY,
  USERS,
  WON_REASONS,
} from "@/examples/crm"

/** Compact cards (name, amount, owner) on the expansion pipeline, in euros and German formatting. */
export default function DealPipelineCompact() {
  const [deals, setDeals] = React.useState(DEALS)
  return (
    <DealPipeline
      className="w-full"
      pipelines={[PIPELINES[1]!]}
      deals={deals}
      users={USERS}
      now={TODAY}
      cardVariant="compact"
      wonReasons={WON_REASONS}
      lostReasons={LOST_REASONS}
      locale="de-DE"
      currency="EUR"
      onDealMove={(m) =>
        setDeals((l) =>
          l.map((d) =>
            d.id === m.dealId
              ? { ...d, stageId: m.toStageId, stageEnteredAt: TODAY }
              : d
          )
        )
      }
    />
  )
}
