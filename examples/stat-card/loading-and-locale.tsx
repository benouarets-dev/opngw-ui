import { StatCard } from "@/components/opngw/stat-card"

/**
 * German tiles rendered on the server: numbers and the sparkline summary follow `locale`; the
 * last tile is still loading.
 */
export default function StatCardLoadingAndLocale() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-3">
      <StatCard
        label="Anfragen"
        value={new Intl.NumberFormat("de").format(1284310)}
        trend={{ value: "12 %", direction: "up" }}
        hint="ggü. den vorigen 24 Stunden"
        points={[820, 940, 1010, 990, 1120, 1240, 1180, 1300]}
        locale="de"
      />
      <StatCard
        label="Fehlerquote"
        value="0,42"
        unit="%"
        trend={{ value: "0,1 Pp.", direction: "down", goodDirection: "down" }}
        hint="ggü. den vorigen 24 Stunden"
        kind="line"
        tone="warning"
        points={[0.61, 0.58, 0.55, 0.49, 0.51, 0.46, 0.44, 0.42]}
        locale="de"
      />
      <StatCard label="Besucher" value="" loading />
    </div>
  )
}
