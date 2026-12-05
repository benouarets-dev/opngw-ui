"use client"

import { ChartCard } from "@/components/opngw/chart-card"

/** Bare: only the header row, the toggle and the body, for use inside a widget frame; starts in the table view. */
export default function ChartCardBare() {
  return (
    <ChartCard
      bare
      className="w-full max-w-sm rounded-xl border p-4"
      title="Deploys"
      summary="Deploys: Mon 4, Tue 7, Wed 5"
      defaultView="table"
      table={{
        columns: [
          { key: "day", label: "Day" },
          { key: "n", label: "Deploys", numeric: true },
        ],
        rows: [
          { day: "Mon", n: 4 },
          { day: "Tue", n: 7 },
          { day: "Wed", n: 5 },
        ],
      }}
    >
      <div className="flex h-24 items-end gap-2">
        {[4, 7, 5].map((n, i) => (
          <div
            key={i}
            className="flex-1 rounded-t bg-[var(--chart-1)]"
            style={{ height: `${n * 12}%` }}
          />
        ))}
      </div>
    </ChartCard>
  )
}
