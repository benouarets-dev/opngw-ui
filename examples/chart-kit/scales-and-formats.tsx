import {
  compactNumber,
  niceTicks,
  percentFormat,
  sequential,
} from "@/components/opngw/chart-kit"

const values = [312, 1840, 4920, 12650, 38400]

/**
 * The helpers that need no chart: "nice" axis ticks for a range, compact numbers and percentages
 * in German, and the sequential steps of one hue from the muted surface to `--chart-1`.
 */
export default function ChartKitScalesAndFormats() {
  const { ticks } = niceTicks(0, 38400)
  const compact = compactNumber("de")
  const percent = percentFormat("de", 1)
  const max = Math.max(...values)
  return (
    <div className="flex w-full max-w-md flex-col gap-4 text-sm">
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground">niceTicks(0, 38400)</span>
        <span className="font-mono text-xs">
          {ticks.map((t) => compact(t)).join(" · ")}
        </span>
      </div>
      <ul className="flex flex-col gap-1.5">
        {values.map((v) => (
          <li key={v} className="flex items-center gap-3">
            <span
              aria-hidden
              className="size-4 shrink-0 rounded-[2px]"
              style={{ background: sequential(v / max) }}
            />
            <span className="flex-1 font-mono tabular-nums">{compact(v)}</span>
            <span className="font-mono text-muted-foreground tabular-nums">
              {percent(v / max)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
