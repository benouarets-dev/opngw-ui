"use client"

import { PlusIcon } from "lucide-react"
import * as React from "react"

import {
  type CrmDeal,
  dealProbability,
  formatMoney,
} from "@/components/opngw/crm"
import { DealPipeline } from "@/components/opngw/deal-pipeline"
import { PageHeader } from "@/components/opngw/page-header"
import { StatCard } from "@/components/opngw/stat-card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  COMPANIES,
  CrmFrame,
  CURRENCY,
  DEALS,
  LOCALE,
  LOST_REASONS,
  PIPELINES,
  TODAY,
  USERS,
  WON_REASONS,
} from "@/examples/crm"

/**
 * The deals pipeline: open pipeline, weighted forecast, won this month and rotting deals as stat
 * cards, then the board of three pipelines; drag deals between stages or onto won / lost (with
 * reasons), switch to compact cards or swimlanes by owner.
 */
export default function CrmPipelineBlock() {
  const [deals, setDeals] = React.useState<CrmDeal[]>(DEALS)
  const [pipelineId, setPipelineId] = React.useState(PIPELINES[0]!.id)
  const [compact, setCompact] = React.useState(false)
  const [lanes, setLanes] = React.useState(false)
  const pipeline = PIPELINES.find((p) => p.id === pipelineId)!
  const kind = (d: CrmDeal) =>
    pipeline.stages.find((s) => s.id === d.stageId)?.kind
  const inP = deals.filter((d) => d.pipelineId === pipelineId)
  const open = inP.filter((d) => kind(d) === "open")
  const wonMonth = inP.filter(
    (d) => kind(d) === "won" && d.closeDate.startsWith(TODAY.slice(0, 7))
  )
  const rotting = open.filter((d) => {
    const s = pipeline.stages.find((x) => x.id === d.stageId)
    return (
      s?.rotDays &&
      (Date.parse(TODAY) - Date.parse(d.stageEnteredAt)) / 86_400_000 >
        s.rotDays
    )
  })
  const money = (n: number) =>
    formatMoney(n, { locale: LOCALE, currency: CURRENCY, compact: true })
  return (
    <CrmFrame current="Deals">
      <PageHeader
        title="Deals"
        description={`${pipeline.name} pipeline · ${open.length} open deals`}
      >
        <label className="flex items-center gap-2 text-sm">
          <Switch checked={compact} onCheckedChange={setCompact} /> Compact
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Switch checked={lanes} onCheckedChange={setLanes} /> By owner
        </label>
        <Button>
          <PlusIcon />
          New deal
        </Button>
      </PageHeader>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Open pipeline"
          value={money(open.reduce((s, d) => s + d.amount, 0))}
          hint={`${open.length} deals`}
        />
        <StatCard
          label="Weighted"
          value={money(
            open.reduce(
              (s, d) => s + d.amount * dealProbability(d, pipeline),
              0
            )
          )}
          hint="By stage probability"
        />
        <StatCard
          label="Won this month"
          value={money(wonMonth.reduce((s, d) => s + d.amount, 0))}
          hint={`${wonMonth.length} deals`}
        />
        <StatCard
          label="Rotting"
          value={rotting.length}
          hint="Longer than the stage allows"
        />
      </div>
      <DealPipeline
        pipelines={PIPELINES}
        pipelineId={pipelineId}
        onPipelineChange={setPipelineId}
        deals={deals}
        users={USERS}
        companies={COMPANIES}
        now={TODAY}
        cardVariant={compact ? "compact" : "detailed"}
        swimlanes={lanes ? "owner" : "none"}
        wonReasons={WON_REASONS}
        lostReasons={LOST_REASONS}
        onAdd={() => {}}
        onDealMove={(m) =>
          setDeals((l) =>
            l.map((d) =>
              d.id === m.dealId
                ? {
                    ...d,
                    stageId: m.toStageId,
                    stageEnteredAt: TODAY,
                    reason: m.reason,
                    closeDate: m.reason ? TODAY : d.closeDate,
                  }
                : d
            )
          )
        }
      />
    </CrmFrame>
  )
}
