import {
  ConversionFunnelWidget,
  PipelineByStageWidget,
} from "@/components/opngw/sales-dashboard"
import { DEALS, FUNNEL_STEPS, PIPELINES } from "@/examples/crm"

/** The funnel next to the weighted pipeline of the expansion pipeline (fixed mode, no toggle). */
export default function SalesDashboardFunnel() {
  return (
    <div className="grid w-full gap-4 lg:grid-cols-2">
      <ConversionFunnelWidget steps={FUNNEL_STEPS} />
      <PipelineByStageWidget
        deals={DEALS}
        pipeline={PIPELINES[1]!}
        mode="weighted"
      />
    </div>
  )
}
