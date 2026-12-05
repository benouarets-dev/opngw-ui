import { BudgetMeter } from "@/components/opngw/budget-meter"
import { BUDGETS } from "@/examples/agents"

/** In a narrow sidebar, in euros and German: only the agents, with their state in words. */
export default function BudgetMeterSidebar() {
  return (
    <BudgetMeter
      scopes={BUDGETS.filter((b) => b.agent)}
      title="Budgets der Agenten"
      period="Dezember 2026"
      currency="EUR"
      locale="de-DE"
      labels={{
        of: "{spend} von {budget}",
        onTrack: "Im Rahmen",
        nearLimit: "Fast erreicht",
        overForecast: "Prognose darüber",
        over: "Überschritten",
        stopped: "Am Limit gestoppt",
        hardStop: "Harte Grenze",
        forecast: "Prognose {amount}",
      }}
      className="w-full max-w-72"
    />
  )
}
