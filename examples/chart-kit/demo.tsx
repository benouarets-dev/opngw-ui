"use client"

import {
  foldOther,
  SERIES_LIMIT,
  seriesColor,
  toCsv,
} from "@/components/opngw/chart-kit"

const series = [
  "api",
  "web",
  "worker",
  "auth",
  "billing",
  "search",
  "cron",
].map((k) => ({
  key: k,
  label: k,
}))
const rows = [
  {
    day: "Mon",
    api: 9,
    web: 7,
    worker: 5,
    auth: 3,
    billing: 2,
    search: 2,
    cron: 1,
  },
]

/** Seven series folded to the palette's five (the rest into "Other", never a cycled colour), and the CSV of the result. */
export default function ChartKitDemo() {
  const folded = foldOther(series, rows)
  return (
    <div className="flex w-full max-w-md flex-col gap-3 text-sm">
      <ul className="flex flex-wrap gap-3">
        {folded.series.map((s, i) => (
          <li key={s.key} className="inline-flex items-center gap-1.5">
            <span
              className="size-3 rounded-[2px]"
              style={{ background: s.color ?? seriesColor(i) }}
            />
            {s.label}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground">
        {SERIES_LIMIT} palette slots: --chart-1 … --chart-5.
      </p>
      <pre className="rounded-md bg-muted p-2 font-mono text-xs">
        {toCsv([{ key: "day", label: "Day" }, ...folded.series], folded.rows)}
      </pre>
    </div>
  )
}
