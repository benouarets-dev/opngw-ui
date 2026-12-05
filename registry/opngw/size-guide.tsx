"use client"

import * as React from "react"
import { RulerIcon } from "lucide-react"

import { formatNumber } from "@/components/opngw/commerce-format"
import { SegmentedControl } from "@/components/opngw/segmented-control"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

/** A size chart: measurements in centimetres per size. */
export interface SizeChart {
  /** The measured body parts, e.g. Chest, Waist, Length. */
  measurements: string[]
  /** One row per size: the size and a value (or `[min, max]`) in cm per measurement. */
  rows: { size: string; values: (number | [number, number])[] }[]
}

/** A tip of how to measure a body part. */
export interface MeasureTip {
  name: string
  description: string
}

/** The texts of the size guide; `{size}` is filled in. */
export interface SizeGuideLabels {
  trigger: string
  title: string
  description: string
  size: string
  cm: string
  inch: string
  unit: string
  chart: string
  howToMeasure: string
  findSize: string
  yourMeasurement: string
  recommended: string
  noMatch: string
}

export const SIZE_GUIDE_LABELS: SizeGuideLabels = {
  trigger: "Size guide",
  title: "Size guide",
  description:
    "Body measurements. If you're between sizes, choose the larger one.",
  size: "Size",
  cm: "cm",
  inch: "in",
  unit: "Unit",
  chart: "Size chart",
  howToMeasure: "How to measure",
  findSize: "Find your size",
  yourMeasurement: "Your {measurement}",
  recommended: "We recommend size {size}",
  noMatch: "No size matches; try the closest one.",
}

const toUnit = (cm: number, unit: "cm" | "in", locale?: string) =>
  formatNumber(unit === "cm" ? cm : cm / 2.54, locale, {
    maximumFractionDigits: unit === "cm" ? 0 : 1,
  })

/**
 * The size chart table with a cm/in toggle, the measuring tips and a size finder (enter the
 * first measurement, get a recommended size). The body of the size guide, for a dialog or a page.
 */
export function SizeGuideContent({
  chart,
  tips = [],
  defaultUnit = "cm",
  highlight,
  locale,
  labels: custom,
  className,
}: {
  chart: SizeChart
  tips?: MeasureTip[]
  defaultUnit?: "cm" | "in"
  /** Highlights a row, e.g. the chosen size. */
  highlight?: string
  locale?: string
  labels?: Partial<SizeGuideLabels>
  className?: string
}) {
  const labels = { ...SIZE_GUIDE_LABELS, ...custom }
  const [unit, setUnit] = React.useState<"cm" | "in">(defaultUnit)
  const [mine, setMine] = React.useState("")
  const id = React.useId()
  const value = Number.parseFloat(mine.replace(",", "."))
  const cm = unit === "cm" ? value : value * 2.54
  const match = Number.isFinite(cm)
    ? chart.rows.find((r) => {
        const v = r.values[0]!
        const [lo, hi] = Array.isArray(v) ? v : [v - 2, v + 2]
        return cm >= lo && cm <= hi
      })
    : undefined
  const show = (v: number | [number, number]) =>
    Array.isArray(v)
      ? `${toUnit(v[0], unit, locale)}–${toUnit(v[1], unit, locale)}`
      : toUnit(v, unit, locale)
  return (
    <div
      data-slot="size-guide"
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">{labels.unit}</span>
        <SegmentedControl
          size="sm"
          aria-label={labels.unit}
          segments={[
            { value: "cm", label: labels.cm },
            { value: "in", label: labels.inch },
          ]}
          value={[unit]}
          onValueChange={(v) => v[0] && setUnit(v[0] as "cm" | "in")}
        />
      </div>
      <UnderlineTabs defaultValue="chart">
        <UnderlineTabsList>
          <UnderlineTabsTrigger value="chart">
            {labels.chart}
          </UnderlineTabsTrigger>
          {tips.length > 0 && (
            <UnderlineTabsTrigger value="measure">
              {labels.howToMeasure}
            </UnderlineTabsTrigger>
          )}
        </UnderlineTabsList>
        <UnderlineTabsContent
          value="chart"
          className="flex flex-col gap-4 pt-2"
        >
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <caption className="sr-only">{labels.chart}</caption>
              <thead className="bg-muted/50">
                <tr>
                  <th scope="col" className="px-3 py-2 text-left font-medium">
                    {labels.size}
                  </th>
                  {chart.measurements.map((m) => (
                    <th
                      key={m}
                      scope="col"
                      className="px-3 py-2 text-right font-medium"
                    >
                      {m}{" "}
                      <span className="font-normal text-muted-foreground">
                        ({unit === "cm" ? labels.cm : labels.inch})
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chart.rows.map((r) => (
                  <tr
                    key={r.size}
                    className={cn(
                      "border-t",
                      (r.size === highlight || r === match) &&
                        "bg-primary/10 font-medium"
                    )}
                  >
                    <th scope="row" className="px-3 py-2 text-left font-medium">
                      {r.size}
                    </th>
                    {r.values.map((v, i) => (
                      <td key={i} className="px-3 py-2 text-right tabular-nums">
                        {show(v)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-1.5 rounded-lg bg-muted/50 p-3">
            <label htmlFor={id} className="text-sm font-medium">
              {labels.findSize}
            </label>
            <div className="flex items-center gap-2">
              <input
                id={id}
                inputMode="decimal"
                value={mine}
                onChange={(e) => setMine(e.target.value)}
                placeholder={labels.yourMeasurement.replace(
                  "{measurement}",
                  chart.measurements[0]?.toLowerCase() ?? ""
                )}
                className="h-8 w-40 rounded-lg border bg-background px-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              />
              <span className="text-sm text-muted-foreground">
                {unit === "cm" ? labels.cm : labels.inch}
              </span>
            </div>
            {mine && (
              <p aria-live="polite" className="text-sm">
                {match
                  ? labels.recommended.replace("{size}", match.size)
                  : labels.noMatch}
              </p>
            )}
          </div>
        </UnderlineTabsContent>
        {tips.length > 0 && (
          <UnderlineTabsContent value="measure" className="pt-2">
            <ol className="flex flex-col gap-3">
              {tips.map((t, i) => (
                <li key={t.name} className="flex gap-3 text-sm">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium">{t.name}</p>
                    <p className="text-muted-foreground">{t.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </UnderlineTabsContent>
        )}
      </UnderlineTabs>
    </div>
  )
}

/**
 * The size guide as a dialog behind a "Size guide" link (or your own `trigger`), for the size
 * option of a variant picker.
 */
export function SizeGuide({
  trigger,
  labels: custom,
  ...content
}: React.ComponentProps<typeof SizeGuideContent> & {
  trigger?: React.ReactElement
}) {
  const labels = { ...SIZE_GUIDE_LABELS, ...custom }
  return (
    <Dialog>
      <DialogTrigger
        render={
          trigger ?? (
            <Button
              variant="link"
              size="sm"
              className="h-auto px-0 text-muted-foreground"
            >
              <RulerIcon />
              {labels.trigger}
            </Button>
          )
        }
      />
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{labels.title}</DialogTitle>
          <DialogDescription>{labels.description}</DialogDescription>
        </DialogHeader>
        <SizeGuideContent {...content} labels={labels} />
      </DialogContent>
    </Dialog>
  )
}
