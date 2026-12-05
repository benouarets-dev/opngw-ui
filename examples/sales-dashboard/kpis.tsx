import { SalesKpis } from "@/components/opngw/sales-dashboard"
import { DEALS, PIPELINES, TODAY } from "@/examples/crm"

/** Three KPIs over the last 30 days, in euros. */
export default function SalesDashboardKpis() {
  return (
    <SalesKpis
      className="w-full lg:grid-cols-3"
      deals={DEALS}
      pipelines={PIPELINES}
      now={TODAY}
      days={30}
      metrics={["winRate", "averageDeal", "cycle"]}
      locale="de-DE"
      currency="EUR"
    />
  )
}
