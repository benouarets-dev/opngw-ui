"use client"

import * as React from "react"
import {
  BanIcon,
  CircleHelpIcon,
  CloudIcon,
  GlobeIcon,
  OctagonAlertIcon,
  RadarIcon,
  ShieldCheckIcon,
  ShieldQuestionIcon,
  TriangleAlertIcon,
  WaypointsIcon,
} from "lucide-react"

import { countryName, flagEmoji } from "@/components/opngw/analytics-format"
import { CopyButton } from "@/components/opngw/copy-button"
import { ICON_TONE } from "@/components/opngw/security-badges"
import {
  fillLabel,
  formatAs,
  formatDateTime,
} from "@/components/opngw/security-format"
import { Sparkline } from "@/components/opngw/sparkline"
import type { Tone } from "@/components/opngw/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"

/** The verdict on an address. */
export type IpReputation = "malicious" | "suspicious" | "known" | "safe"

/** Known classifications; others are shown as given. */
export type IpClassification =
  "scanner" | "tor" | "proxy" | "vpn" | "cloud" | "crawler" | (string & {})

/** The threat-intelligence summary of one address. */
export interface IpReputationData {
  ip: string
  reputation: IpReputation
  /** 0–1. */
  confidence: number
  range?: string
  country?: string
  asNumber?: number
  asName?: string
  reverseDns?: string
  firstSeen?: number
  lastSeen?: number
  /** Observed attack behaviours. */
  behaviors: { id: string; label: string; description?: string }[]
  /** MITRE ATT&CK techniques. */
  mitre: { id: string; name: string }[]
  classifications: IpClassification[]
  /** Countries it attacked, with their share (0–1). */
  targetCountries: { country: string; share: number }[]
  /** Reports per day, oldest first. */
  history: number[]
  /** The day of the first history value. */
  historyStart?: number
  /** Blocklists that contain the address. */
  blocklists: { name: string; source?: string }[]
  /** 0–5 scores. */
  scores?: {
    aggressiveness: number
    threat: number
    trust: number
    anomaly: number
  }
  /** Reports by the community. */
  reports?: number
}

/** The texts of the IP reputation. */
export interface IpReputationLabels {
  reputations: Record<IpReputation, string>
  confidence: string
  classifications: Record<string, string>
  behaviors: string
  mitre: string
  targets: string
  history: string
  historyLabel: string
  blocklists: string
  noBlocklists: string
  network: string
  range: string
  reverseDns: string
  country: string
  firstSeen: string
  lastSeen: string
  reports: string
  scores: string
  scoreNames: Record<"aggressiveness" | "threat" | "trust" | "anomaly", string>
  scoreValue: string
  ban: string
  allowlist: string
  copy: string
  none: string
}

export const IP_REPUTATION_LABELS: IpReputationLabels = {
  reputations: {
    malicious: "Malicious",
    suspicious: "Suspicious",
    known: "Known",
    safe: "Safe",
  },
  confidence: "{value} confidence",
  classifications: {
    scanner: "Scanner",
    tor: "Tor exit node",
    proxy: "Proxy",
    vpn: "VPN",
    cloud: "Cloud provider",
    crawler: "Crawler",
  },
  behaviors: "Behaviours",
  mitre: "MITRE ATT&CK techniques",
  targets: "Targeted countries",
  history: "Reports",
  historyLabel: "Reports per day over {days} days",
  blocklists: "Blocklists",
  noBlocklists: "Not on any blocklist",
  network: "AS",
  range: "Range",
  reverseDns: "Reverse DNS",
  country: "Location",
  firstSeen: "First seen",
  lastSeen: "Last seen",
  reports: "Reports",
  scores: "Scores",
  scoreNames: {
    aggressiveness: "Aggressiveness",
    threat: "Threat",
    trust: "Trust",
    anomaly: "Anomaly",
  },
  scoreValue: "{name}: {value} of 5",
  ban: "Ban",
  allowlist: "Allowlist",
  copy: "Copy address",
  none: "—",
}

const REPUTATION_TONE: Record<IpReputation, Tone> = {
  malicious: "danger",
  suspicious: "warning",
  known: "info",
  safe: "success",
}

const REPUTATION_ICON = {
  malicious: OctagonAlertIcon,
  suspicious: TriangleAlertIcon,
  known: ShieldQuestionIcon,
  safe: ShieldCheckIcon,
} satisfies Record<IpReputation, React.ElementType>

const CLASS_ICON: Record<string, React.ElementType> = {
  scanner: RadarIcon,
  tor: WaypointsIcon,
  proxy: WaypointsIcon,
  vpn: WaypointsIcon,
  cloud: CloudIcon,
  crawler: GlobeIcon,
}

function Section({
  title,
  children,
  className,
}: {
  title: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("flex flex-col gap-2", className)}>
      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {title}
      </h3>
      {children}
    </section>
  )
}

/**
 * The CTI detail of one address, like the CrowdSec console's IP page: the verdict (malicious,
 * suspicious, known, safe) with confidence, classifications (scanner, Tor, proxy, cloud …),
 * behaviours and MITRE ATT&CK techniques, first and last seen, the countries it targeted, a
 * history sparkline of reports, blocklist memberships, reverse DNS, range and AS, and 0–5 scores.
 * `onBan` and `onAllowlist` are callbacks.
 */
export function IpReputationCard({
  data,
  onBan,
  onAllowlist,
  locale = "en-US",
  labels: custom,
  className,
}: {
  data: IpReputationData
  onBan?: (ip: string) => void
  onAllowlist?: (ip: string) => void
  locale?: string
  labels?: Partial<IpReputationLabels>
  className?: string
}) {
  const labels = { ...IP_REPUTATION_LABELS, ...custom }
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const percent = new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
    maximumFractionDigits: 0,
  })
  const tone = REPUTATION_TONE[data.reputation]
  const Icon = REPUTATION_ICON[data.reputation]
  const facts: [string, React.ReactNode][] = [
    [
      labels.country,
      data.country
        ? `${flagEmoji(data.country)} ${countryName(data.country, locale)}`
        : labels.none,
    ],
    [labels.network, formatAs(data.asNumber, data.asName) || labels.none],
    [
      labels.range,
      <span key="r" className="font-mono">
        {data.range ?? labels.none}
      </span>,
    ],
    [
      labels.reverseDns,
      <span key="d" className="font-mono break-all">
        {data.reverseDns ?? labels.none}
      </span>,
    ],
    [
      labels.firstSeen,
      data.firstSeen ? formatDateTime(data.firstSeen, locale) : labels.none,
    ],
    [
      labels.lastSeen,
      data.lastSeen ? formatDateTime(data.lastSeen, locale) : labels.none,
    ],
    ...(data.reports !== undefined
      ? [[labels.reports, number.format(data.reports)] as [string, string]]
      : []),
  ]

  return (
    <Card data-slot="ip-reputation" className={cn("gap-5", className)}>
      <CardHeader className="flex flex-wrap items-start gap-4">
        <div
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-xl border",
            ICON_TONE[tone]
          )}
        >
          <Icon className="size-6" aria-hidden />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-1">
            <CardTitle className="font-mono text-xl break-all">
              {data.ip}
            </CardTitle>
            <CopyButton value={data.ip} label={labels.copy} />
          </div>
          <CardDescription className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="gap-1">
              <Icon className={cn("size-3.5", ICON_TONE[tone])} aria-hidden />
              {labels.reputations[data.reputation]}
            </Badge>
            <span>
              {fillLabel(labels.confidence, {
                value: percent.format(data.confidence),
              })}
            </span>
          </CardDescription>
        </div>
        {(onBan || onAllowlist) && (
          <div className="flex gap-2">
            {onAllowlist && (
              <Button variant="outline" onClick={() => onAllowlist(data.ip)}>
                <ShieldCheckIcon />
                {labels.allowlist}
              </Button>
            )}
            {onBan && (
              <Button variant="destructive" onClick={() => onBan(data.ip)}>
                <BanIcon />
                {labels.ban}
              </Button>
            )}
          </div>
        )}
      </CardHeader>
      <CardContent className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="flex flex-col gap-5">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            {facts.map(([term, value]) => (
              <div key={term} className="min-w-0">
                <dt className="text-xs text-muted-foreground">{term}</dt>
                <dd className="truncate">{value}</dd>
              </div>
            ))}
          </dl>
          {data.classifications.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {data.classifications.map((c) => {
                const CIcon = CLASS_ICON[c] ?? CircleHelpIcon
                return (
                  <Badge key={c} variant="secondary" className="gap-1">
                    <CIcon className="size-3.5" aria-hidden />
                    {labels.classifications[c] ?? c}
                  </Badge>
                )
              })}
            </div>
          )}
          <Section title={labels.history}>
            <Sparkline
              values={data.history}
              kind="area"
              tone={tone === "danger" ? "danger" : "default"}
              label={fillLabel(labels.historyLabel, {
                days: data.history.length,
              })}
              format={(v) => number.format(v)}
              className="h-12 w-full"
            />
          </Section>
          {data.scores && (
            <Section title={labels.scores}>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
                {(
                  Object.keys(
                    labels.scoreNames
                  ) as (keyof typeof labels.scoreNames)[]
                ).map((k) => {
                  const v = data.scores![k]
                  return (
                    <li
                      key={k}
                      className="flex items-center justify-between gap-2 text-sm"
                      aria-label={fillLabel(labels.scoreValue, {
                        name: labels.scoreNames[k],
                        value: v,
                      })}
                    >
                      <span className="text-muted-foreground">
                        {labels.scoreNames[k]}
                      </span>
                      <span aria-hidden className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <span
                            key={i}
                            className={cn(
                              "h-2 w-3 rounded-sm",
                              i <= v ? "bg-foreground/70" : "bg-muted"
                            )}
                          />
                        ))}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </Section>
          )}
        </div>
        <div className="flex flex-col gap-5">
          <Section title={labels.behaviors}>
            <ul className="flex flex-col gap-1.5">
              {data.behaviors.map((b) => (
                <li key={b.id} className="text-sm">
                  <span className="font-medium">{b.label}</span>
                  {b.description && (
                    <span className="text-muted-foreground">
                      {" "}
                      – {b.description}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </Section>
          <Section title={labels.mitre}>
            <ul className="flex flex-wrap gap-1.5">
              {data.mitre.map((t) => (
                <li key={t.id}>
                  <Badge variant="outline" className="gap-1.5">
                    <span className="font-mono">{t.id}</span>
                    <span className="text-muted-foreground">{t.name}</span>
                  </Badge>
                </li>
              ))}
            </ul>
          </Section>
          <Section title={labels.targets}>
            <ul className="flex flex-col gap-1.5">
              {data.targetCountries.map((t) => (
                <li
                  key={t.country}
                  className="relative flex items-center justify-between overflow-hidden rounded-md px-2 py-1 text-sm"
                >
                  <span
                    aria-hidden
                    className="absolute inset-y-0 left-0 bg-[var(--chart-1)] opacity-15"
                    style={{ width: `${t.share * 100}%` }}
                  />
                  <span className="relative">
                    {flagEmoji(t.country)} {countryName(t.country, locale)}
                  </span>
                  <span className="relative text-muted-foreground tabular-nums">
                    {percent.format(t.share)}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
          <Section title={labels.blocklists}>
            {data.blocklists.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {labels.noBlocklists}
              </p>
            ) : (
              <ul className="flex flex-wrap gap-1.5">
                {data.blocklists.map((b) => (
                  <li key={b.name}>
                    <Badge variant="outline" className="gap-1.5">
                      <span className="font-mono">{b.name}</span>
                      {b.source && (
                        <span className="text-muted-foreground">
                          {b.source}
                        </span>
                      )}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      </CardContent>
    </Card>
  )
}
