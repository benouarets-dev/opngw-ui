"use client"

import * as React from "react"

import { countryName, flagEmoji } from "@/components/opngw/analytics-format"
import {
  fillLabel,
  formatAgo,
  formatAs,
  formatDateTime,
  useNow,
  usePrefersReducedMotion,
} from "@/components/opngw/security-format"
import { WorldMap, type WorldMapLabels } from "@/components/opngw/world-map"
import {
  WORLD_COUNTRY_PATHS,
  WORLD_MAP_VIEWBOX,
} from "@/components/opngw/world-map-paths"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

/** Attacks from one source country. */
export interface AttackFlow {
  /** ISO 3166-1 alpha-2. */
  country: string
  count: number
}

/** One attack of the live stream. */
export interface LiveAttack {
  id: string
  country: string
  at: number
}

/** A row of the top-attackers table. */
export interface TopAttacker {
  ip: string
  country?: string
  asNumber?: number
  asName?: string
  count: number
  lastSeen: number
  scenario?: string
}

/** The texts of the attack map. */
export interface AttackMapLabels {
  title: string
  live: string
  paused: string
  summary: string
  target: string
  attackers: string
  ip: string
  network: string
  scenario: string
  count: string
  lastSeen: string
  inspect: string
  empty: string
  map: Partial<WorldMapLabels>
}

export const ATTACK_MAP_LABELS: AttackMapLabels = {
  title: "Live attacks",
  live: "Live",
  paused: "Animation off (reduced motion)",
  summary: "Attacks from {count} countries towards {target}",
  target: "Protected applications in {country}",
  attackers: "Top attackers",
  ip: "IP",
  network: "AS",
  scenario: "Scenario",
  count: "Events",
  lastSeen: "Last seen",
  inspect: "Inspect {ip}",
  empty: "No attacks",
  map: { metric: "attacks" },
}

/* -------------------------------------------------------------------------------------------------
 * Country centroids from the map's own paths
 * -----------------------------------------------------------------------------------------------*/

let centroids: Map<string, [number, number]> | undefined

/** The centroid of each country's largest polygon, in the map's viewBox units. */
function countryCentroids() {
  if (centroids) return centroids
  centroids = new Map()
  for (const c of WORLD_COUNTRY_PATHS) {
    const tokens = c.d.match(/[Mlz]|-?\d+(?:\.\d+)?/g) ?? []
    const rings: [number, number][][] = []
    let ring: [number, number][] = []
    let x = 0
    let y = 0
    let cmd = ""
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i]
      if (t === "M" || t === "l" || t === "z") {
        cmd = t
        if (t === "z" && ring.length) {
          rings.push(ring)
          ring = []
        }
        continue
      }
      const nx = Number(t)
      const ny = Number(tokens[++i])
      if (cmd === "M") {
        if (ring.length) rings.push(ring)
        x = nx
        y = ny
        ring = [[x, y]]
        cmd = "l"
      } else {
        x += nx
        y += ny
        ring.push([x, y])
      }
    }
    if (ring.length) rings.push(ring)
    let best: [number, number] | undefined
    let bestArea = -1
    for (const r of rings) {
      let a = 0
      let cx = 0
      let cy = 0
      for (let i = 0; i < r.length; i++) {
        const [x0, y0] = r[i]
        const [x1, y1] = r[(i + 1) % r.length]
        const f = x0 * y1 - x1 * y0
        a += f
        cx += (x0 + x1) * f
        cy += (y0 + y1) * f
      }
      const area = Math.abs(a / 2)
      if (area > bestArea && a !== 0) {
        bestArea = area
        best = [cx / (3 * a), cy / (3 * a)]
      }
    }
    if (best) centroids.set(c.id, best)
  }
  return centroids
}

/** A quadratic curve from `a` to `b`, bowed upwards by a share of its length. */
function arc(a: [number, number], b: [number, number]) {
  const [x1, y1] = a
  const [x2, y2] = b
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  const len = Math.hypot(x2 - x1, y2 - y1)
  const cx = mx
  const cy = my - Math.min(220, len * 0.35)
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`
}

/* -------------------------------------------------------------------------------------------------
 * Live store
 * -----------------------------------------------------------------------------------------------*/

const PULSE_MS = 2_400

function createPulseStore(max = 40) {
  let items: (LiveAttack & { received: number })[] = []
  return {
    get: () => items,
    push: (a: LiveAttack) => {
      if (items.some((x) => x.id === a.id)) return
      items = [...items, { ...a, received: Date.now() }].slice(-max)
    },
    prune: () => {
      const cut = Date.now() - PULSE_MS
      const next = items.filter((x) => x.received > cut)
      const changed = next.length !== items.length
      if (changed) items = next
      return changed
    },
  }
}

const EMPTY: (LiveAttack & { received: number })[] = []

/**
 * A live attack map: the world map (choropleth of attacks by source country) with arcs from the
 * source countries to the protected target, sized by volume, and pulses for each attack of the
 * live stream (`subscribe` delivers them; it returns its unsubscribe). With reduced motion the
 * arcs stay still and pulses are static markers. Next to it the top attackers with country, AS,
 * scenario, event count and last seen; `onSelectAttacker` opens an IP.
 */
export function AttackMap({
  flows,
  target,
  attackers = [],
  subscribe,
  onSelectAttacker,
  onSelectCountry,
  selectedCountries,
  maxFlows = 12,
  now,
  initialNow,
  locale = "en-US",
  labels: custom,
  className,
}: {
  flows: AttackFlow[]
  /** The country of the protected applications (ISO 3166-1 alpha-2). */
  target: string
  attackers?: TopAttacker[]
  subscribe?: (push: (attack: LiveAttack) => void) => () => void
  onSelectAttacker?: (ip: string) => void
  onSelectCountry?: (country: string) => void
  selectedCountries?: string[]
  /** Arcs drawn for the biggest sources. */
  maxFlows?: number
  /** The clock for "last seen" (stable function; defaults to Date.now). */
  now?: () => number
  initialNow?: number
  locale?: string
  labels?: Partial<AttackMapLabels>
  className?: string
}) {
  const labels = { ...ATTACK_MAP_LABELS, ...custom }
  const reduced = usePrefersReducedMotion()
  const current = useNow(now, initialNow, 30_000)
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const store = React.useMemo(() => createPulseStore(), [])
  const subscribeStore = React.useCallback(
    (listener: () => void) => {
      if (!subscribe) return () => {}
      const stop = subscribe((a) => {
        store.push(a)
        listener()
      })
      const timer = setInterval(() => {
        if (store.prune()) listener()
      }, 400)
      return () => {
        stop()
        clearInterval(timer)
      }
    },
    [store, subscribe]
  )
  const pulses = React.useSyncExternalStore(
    subscribeStore,
    store.get,
    () => EMPTY
  )

  const points = countryCentroids()
  const to = points.get(target.toUpperCase())
  const top = [...flows]
    .filter((f) => f.country.toUpperCase() !== target.toUpperCase())
    .sort((a, b) => b.count - a.count)
    .slice(0, maxFlows)
  const max = Math.max(1, ...top.map((f) => f.count))
  const flowPath = new Map<string, string>()
  if (to)
    for (const f of top) {
      const from = points.get(f.country.toUpperCase())
      if (from) flowPath.set(f.country.toUpperCase(), arc(from, to))
    }

  return (
    <div
      data-slot="attack-map"
      className={cn(
        "@container grid gap-4 @4xl:grid-cols-[1fr_22rem]",
        className
      )}
    >
      <Card className="gap-3">
        <CardHeader className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>{labels.title}</CardTitle>
          {subscribe && (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="relative flex size-2">
                {!reduced && (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-destructive opacity-60 motion-reduce:hidden" />
                )}
                <span className="relative inline-flex size-2 rounded-full bg-destructive" />
              </span>
              {reduced ? labels.paused : labels.live}
            </span>
          )}
        </CardHeader>
        <CardContent>
          <div
            className="relative"
            role="group"
            aria-label={fillLabel(labels.summary, {
              count: number.format(flows.length),
              target: countryName(target, locale),
            })}
          >
            <WorldMap
              data={flows.map((f) => ({ country: f.country, value: f.count }))}
              locale={locale}
              onSelect={onSelectCountry}
              selected={selectedCountries}
              labels={labels.map}
            />
            <svg
              viewBox={WORLD_MAP_VIEWBOX}
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-auto w-full"
              style={{ aspectRatio: "2000 / 870" }}
            >
              {top.map((f) => {
                const d = flowPath.get(f.country.toUpperCase())
                if (!d) return null
                const w = 3 + 9 * Math.sqrt(f.count / max)
                return (
                  <g key={f.country}>
                    <path
                      d={d}
                      fill="none"
                      stroke="var(--chart-5)"
                      strokeOpacity={0.45}
                      strokeWidth={w}
                      strokeLinecap="round"
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke="var(--chart-5)"
                      strokeWidth={w}
                      strokeLinecap="round"
                      strokeDasharray="24 56"
                    >
                      {!reduced && (
                        <animate
                          attributeName="stroke-dashoffset"
                          from="80"
                          to="0"
                          dur={`${1.2 + (1 - f.count / max) * 1.6}s`}
                          repeatCount="indefinite"
                        />
                      )}
                    </path>
                  </g>
                )
              })}
              {pulses.map((p) => {
                const from = points.get(p.country.toUpperCase())
                if (!from) return null
                const d = flowPath.get(p.country.toUpperCase())
                return reduced ? (
                  <circle
                    key={p.id}
                    cx={from[0]}
                    cy={from[1]}
                    r={14}
                    fill="none"
                    stroke="var(--destructive)"
                    strokeWidth={4}
                  />
                ) : (
                  <g key={p.id}>
                    <circle
                      cx={from[0]}
                      cy={from[1]}
                      r={8}
                      fill="none"
                      stroke="var(--destructive)"
                      strokeWidth={4}
                    >
                      <animate
                        attributeName="r"
                        from="8"
                        to="48"
                        dur="1.4s"
                        fill="freeze"
                      />
                      <animate
                        attributeName="opacity"
                        from="1"
                        to="0"
                        dur="1.4s"
                        fill="freeze"
                      />
                    </circle>
                    {d && (
                      <circle r={8} fill="var(--destructive)">
                        <animateMotion dur="1.2s" path={d} fill="freeze" />
                        <animate
                          attributeName="opacity"
                          values="1;1;0"
                          dur="1.6s"
                          fill="freeze"
                        />
                      </circle>
                    )}
                  </g>
                )
              })}
              {to && (
                <g>
                  <circle
                    cx={to[0]}
                    cy={to[1]}
                    r={18}
                    fill="var(--background)"
                    stroke="var(--foreground)"
                    strokeWidth={5}
                  />
                  <circle
                    cx={to[0]}
                    cy={to[1]}
                    r={4}
                    fill="var(--foreground)"
                  />
                </g>
              )}
            </svg>
            {to && (
              <p className="sr-only">
                {fillLabel(labels.target, {
                  country: countryName(target, locale),
                })}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
      <Card className="gap-3">
        <CardHeader>
          <CardTitle>{labels.attackers}</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">{labels.ip}</TableHead>
                <TableHead className="text-right">{labels.count}</TableHead>
                <TableHead className="pr-4">{labels.lastSeen}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attackers.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="h-16 text-center text-muted-foreground"
                  >
                    {labels.empty}
                  </TableCell>
                </TableRow>
              )}
              {attackers.map((a) => (
                <TableRow key={a.ip}>
                  <TableCell className="max-w-56 pl-4">
                    <div className="flex items-center gap-1.5">
                      {a.country && (
                        <span
                          role="img"
                          aria-label={countryName(a.country, locale)}
                          title={countryName(a.country, locale)}
                        >
                          {flagEmoji(a.country)}
                        </span>
                      )}
                      {onSelectAttacker ? (
                        <button
                          type="button"
                          className="truncate rounded-sm font-mono text-xs outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                          aria-label={fillLabel(labels.inspect, { ip: a.ip })}
                          onClick={() => onSelectAttacker(a.ip)}
                        >
                          {a.ip}
                        </button>
                      ) : (
                        <span className="truncate font-mono text-xs">
                          {a.ip}
                        </span>
                      )}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {formatAs(a.asNumber, a.asName)}
                      {a.scenario && (
                        <span className="font-mono">
                          {" · "}
                          {a.scenario.split("/").pop()}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {number.format(a.count)}
                  </TableCell>
                  <TableCell className="pr-4 whitespace-nowrap text-muted-foreground">
                    <time
                      dateTime={new Date(a.lastSeen).toISOString()}
                      title={formatDateTime(a.lastSeen, locale)}
                    >
                      {formatAgo(a.lastSeen, current, locale)}
                    </time>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
