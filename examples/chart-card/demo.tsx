"use client"

import {
  ChartCard,
  ChartLegend,
  TipRow,
  useChartTip,
} from "@/components/opngw/chart-card"
import { seriesColor } from "@/components/opngw/chart-kit"

const rows = [
  { key: "eu", label: "EU", value: 42 },
  { key: "us", label: "US", value: 31 },
  { key: "apac", label: "APAC", value: 18 },
]

/** A custom SVG chart in the chart card: legend, hover tooltip, role=img summary and the table toggle. */
export default function ChartCardDemo() {
  const { host, show, hide, tip } = useChartTip()
  return (
    <ChartCard
      className="w-full max-w-md"
      title="Share of traffic"
      description="By region"
      summary={`Share of traffic: ${rows.map((r) => `${r.label} ${r.value} %`).join(", ")}`}
      table={{
        columns: [
          { key: "label", label: "Region" },
          {
            key: "value",
            label: "Share",
            numeric: true,
            format: (v) => `${v} %`,
          },
        ],
        rows,
      }}
      legend={
        <ChartLegend
          items={rows.map((r, i) => ({
            key: r.key,
            label: r.label,
            color: seriesColor(i),
          }))}
        />
      }
    >
      <div ref={host} className="relative" onPointerLeave={hide}>
        <svg viewBox="0 0 300 24" className="h-8 w-full">
          {
            rows.reduce<{ x: number; el: React.ReactNode[] }>(
              (acc, r, i) => {
                const w = (r.value / 91) * 300
                acc.el.push(
                  <rect
                    key={r.key}
                    x={acc.x}
                    width={Math.max(0, w - 2)}
                    height={24}
                    rx={4}
                    fill={seriesColor(i)}
                    onPointerMove={(e) =>
                      show(
                        e,
                        <TipRow
                          color={seriesColor(i)}
                          label={r.label}
                          value={`${r.value} %`}
                        />
                      )
                    }
                  />
                )
                acc.x += w
                return acc
              },
              { x: 0, el: [] }
            ).el
          }
        </svg>
        {tip}
      </div>
    </ChartCard>
  )
}
