"use client"

import { ChevronDownIcon, RefreshCwIcon } from "lucide-react"
import * as React from "react"

import { LiveIndicator } from "@/components/opngw/live-indicator"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/** An interval choice: seconds (0 = off) and its text. */
export interface RefreshInterval {
  seconds: number
  label: string
}

export const REFRESH_INTERVALS: RefreshInterval[] = [
  { seconds: 0, label: "Off" },
  { seconds: 10, label: "10s" },
  { seconds: 30, label: "30s" },
  { seconds: 60, label: "1m" },
  { seconds: 300, label: "5m" },
]

/** The texts of the refresh picker. */
export interface RefreshPickerLabels {
  refresh: string
  interval: string
  live: string
  paused: string
  refreshing: string
}

export const REFRESH_PICKER_LABELS: RefreshPickerLabels = {
  refresh: "Refresh now",
  interval: "Auto-refresh",
  live: "Live",
  paused: "Paused",
  refreshing: "Refreshing…",
}

/**
 * The auto-refresh control of a dashboard: a live indicator (pulsing while auto-refresh runs), a
 * "refresh now" button and a menu of intervals (off, 10s, 30s, 1m, 5m by default). While an
 * interval is set it calls `onRefresh` on that cadence (pass a stable callback, e.g.
 * `router.refresh`); the interval is the application's state (`value`, `onValueChange`), so it can
 * live in the URL.
 */
export function RefreshPicker({
  value,
  onValueChange,
  onRefresh,
  refreshing = false,
  intervals = REFRESH_INTERVALS,
  labels: custom,
  className,
}: {
  /** Seconds between refreshes; 0 = off. */
  value: number
  onValueChange?: (seconds: number) => void
  onRefresh?: () => void
  /** Spins the button and shows the connecting state while a refresh runs. */
  refreshing?: boolean
  intervals?: RefreshInterval[]
  labels?: Partial<RefreshPickerLabels>
  className?: string
}) {
  const labels = { ...REFRESH_PICKER_LABELS, ...custom }
  // The timer lives as long as this node with this interval and callback: a ref callback with
  // cleanup instead of an effect.
  const timer = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (!node || value <= 0 || !onRefresh) return
      const id = window.setInterval(() => {
        if (document.visibilityState === "visible") onRefresh()
      }, value * 1000)
      return () => window.clearInterval(id)
    },
    [value, onRefresh]
  )
  const current =
    intervals.find((i) => i.seconds === value)?.label ?? `${value}s`
  return (
    <div
      ref={timer}
      data-slot="refresh-picker"
      className={cn("inline-flex items-center gap-2", className)}
    >
      <LiveIndicator
        state={refreshing ? "connecting" : value > 0 ? "connected" : "offline"}
        labels={{
          connected: labels.live,
          connecting: labels.refreshing,
          offline: labels.paused,
        }}
      />
      <div className="inline-flex items-center">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={labels.refresh}
          disabled={!onRefresh || refreshing}
          className="rounded-r-none"
          onClick={onRefresh}
        >
          <RefreshCwIcon className={cn(refreshing && "animate-spin")} />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={`${labels.interval}: ${current}`}
                className="-ml-px rounded-l-none tabular-nums"
              />
            }
          >
            {current}
            <ChevronDownIcon aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{labels.interval}</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={String(value)}
                onValueChange={(v) => onValueChange?.(Number(v))}
              >
                {intervals.map((i) => (
                  <DropdownMenuRadioItem
                    key={i.seconds}
                    value={String(i.seconds)}
                  >
                    {i.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
