"use client"

import {
  CHART_PALETTES,
  ChartPalettePicker,
  setChartPalette,
  useChartPalette,
} from "@/components/opngw/chart-palette"
import { cn } from "@/lib/utils"

/** Pick a palette: every chart on the site changes, and the choice survives a reload. */
export default function ChartPaletteDemo() {
  const current = useChartPalette()
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <ChartPalettePicker />
      <div className="grid w-full grid-cols-2 gap-2">
        {CHART_PALETTES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setChartPalette(p.id)}
            aria-pressed={current === p.id}
            className={cn(
              "flex flex-col gap-2 rounded-lg border p-3 text-left text-sm hover:bg-muted",
              current === p.id && "border-primary ring-1 ring-primary"
            )}
          >
            {p.label}
            <span className="flex h-6 overflow-hidden rounded-md">
              {p.light.map((color) => (
                <span
                  key={color}
                  className="flex-1"
                  style={{ background: color }}
                />
              ))}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
