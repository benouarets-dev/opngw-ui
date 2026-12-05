"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  annotationLayers,
  AnnotationList,
} from "@/components/opngw/chart-annotations"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

import { compact, dailyTraffic, trafficAnnotations } from "../dashboards-pro"

/**
 * The annotation layers inside your own recharts chart (an area chart here), with the list;
 * hover a note to highlight it, click a badge to pin it.
 */
export default function ChartAnnotationsLayers() {
  const [active, setActive] = React.useState<string | null>(null)
  const errors = dailyTraffic.map((d) => ({ date: d.date, errors: d.errors }))
  return (
    <div
      role="group"
      aria-label="Errors per day with annotations"
      className="flex w-full max-w-3xl flex-col gap-3"
    >
      <ChartContainer
        config={{ errors: { label: "Errors", color: "var(--chart-2)" } }}
        className="aspect-auto h-56 w-full"
      >
        <AreaChart data={errors} margin={{ left: 0, right: 12, top: 16 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            minTickGap={32}
            tickFormatter={(v: string) => v.slice(5)}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={40}
            tickFormatter={(v: number) => compact.format(v)}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          {annotationLayers(
            trafficAnnotations.filter((a) => a.tone === "incident"),
            {
              active,
              onSelect: (id) => setActive((a) => (a === id ? null : id)),
            }
          )}
          <Area
            dataKey="errors"
            type="monotone"
            stroke="var(--color-errors)"
            fill="var(--color-errors)"
            fillOpacity={0.15}
            strokeWidth={2}
            isAnimationActive={false}
          />
        </AreaChart>
      </ChartContainer>
      <AnnotationList
        annotations={trafficAnnotations.filter((a) => a.tone === "incident")}
        active={active}
        onActiveChange={setActive}
      />
    </div>
  )
}
