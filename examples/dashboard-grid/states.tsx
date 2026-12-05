"use client"

import * as React from "react"

import { DashboardGrid } from "@/components/opngw/dashboard-grid"
import { Sparkline } from "@/components/opngw/sparkline"
import { WidgetFrame } from "@/components/opngw/widget-frame"

import { hourly } from "../dashboards"

const FRAME = {
  menu: "Widget-Aktionen",
  loading: "Wird geladen …",
  empty: "Keine Daten in diesem Zeitraum",
  error: "Dieses Widget konnte nicht geladen werden.",
  retry: "Erneut versuchen",
}

/**
 * A dashboard in view mode with German labels whose widgets are in different states: ready,
 * loading, empty and failed with a retry that loads the widget again.
 */
export default function DashboardGridStates() {
  const [failed, setFailed] = React.useState(true)
  return (
    <DashboardGrid
      className="w-full"
      labels={{ label: "Übersicht" }}
      widgets={[
        {
          id: "requests",
          size: "l",
          title: "Anfragen",
          content: (
            <WidgetFrame title="Anfragen" labels={FRAME}>
              <Sparkline
                label="Anfragen"
                kind="area"
                values={hourly.map((h) => h.requests)}
                className="h-16 w-full"
              />
            </WidgetFrame>
          ),
        },
        {
          id: "latency",
          size: "l",
          title: "p95-Latenz",
          content: (
            <WidgetFrame title="p95-Latenz" state="loading" labels={FRAME} />
          ),
        },
        {
          id: "queue",
          size: "m",
          title: "Warteschlange",
          content: (
            <WidgetFrame title="Warteschlange" state="empty" labels={FRAME} />
          ),
        },
        {
          id: "errors",
          size: "m",
          title: "Fehler",
          content: (
            <WidgetFrame
              title="Fehler"
              state={failed ? "error" : "ready"}
              onRetry={() => setFailed(false)}
              labels={FRAME}
            >
              <Sparkline
                label="Fehler"
                values={hourly.map((h) => h.errors)}
                className="h-16 w-full"
              />
            </WidgetFrame>
          ),
        },
        {
          id: "cpu",
          size: "m",
          title: "CPU",
          content: (
            <WidgetFrame title="CPU" labels={FRAME}>
              <p className="text-2xl font-semibold tabular-nums">46 %</p>
            </WidgetFrame>
          ),
        },
      ]}
    />
  )
}
