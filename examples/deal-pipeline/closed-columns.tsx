import { DealPipeline } from "@/components/opngw/deal-pipeline"
import { COMPANIES, DEALS, PIPELINES, TODAY, USERS } from "@/examples/crm"

/** Read-only (no `onDealMove`) with the won and lost stages shown as columns. */
export default function DealPipelineClosedColumns() {
  return (
    <DealPipeline
      className="w-full"
      pipelines={[PIPELINES[2]!]}
      deals={DEALS}
      users={USERS}
      companies={COMPANIES}
      now={TODAY}
      showClosed
    />
  )
}
