"use client"

import * as React from "react"

import { DealPipeline } from "@/components/opngw/deal-pipeline"
import { COMPANIES, DEALS, PIPELINES, TODAY, USERS } from "@/examples/crm"

/** Swimlanes by owner on the partner pipeline: one row per rep with their open pipeline. */
export default function DealPipelineSwimlanes() {
  const [deals, setDeals] = React.useState(DEALS)
  return (
    <DealPipeline
      className="w-full"
      pipelines={PIPELINES}
      defaultPipelineId="partner"
      deals={deals}
      users={USERS}
      companies={COMPANIES}
      now={TODAY}
      swimlanes="owner"
      cardVariant="compact"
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
