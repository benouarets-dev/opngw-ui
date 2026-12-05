"use client"

import * as React from "react"
import {
  BadgeCheckIcon,
  BotIcon,
  CpuIcon,
  PuzzleIcon,
  ScanEyeIcon,
  UserIcon,
} from "lucide-react"

import { ToneBadge } from "@/components/opngw/security-badges"
import { fillLabel } from "@/components/opngw/security-format"
import type { Tone } from "@/components/opngw/status-badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

/** How a suspected bot is challenged. */
export type BotChallenge = "js" | "captcha" | "pow"

/** What happens below the score threshold. */
export type BotAction = "challenge" | "block" | "log"

/** A verified crawler that can be let through. */
export interface VerifiedBot {
  id: string
  name: string
  category?: string
  allowed: boolean
}

/** The bot protection settings. */
export interface BotProtectionSettings {
  enabled: boolean
  challenge: BotChallenge
  /** Requests with a bot score below this (1 = automated … 99 = person) get the action. */
  threshold: number
  action: BotAction
  verifiedBots: VerifiedBot[]
}

/** A user agent with its requests and typical score. */
export interface BotUserAgent {
  userAgent: string
  requests: number
  score: number
  /** The verified crawler's name, if verified by reverse DNS. */
  verified?: string
}

/** The texts of bot protection. */
export interface BotProtectionLabels {
  title: string
  description: string
  enabled: string
  challenge: string
  challenges: Record<BotChallenge, { label: string; description: string }>
  threshold: string
  thresholdHint: string
  action: string
  actions: Record<BotAction, string>
  verifiedBots: string
  verifiedBotsDescription: string
  allowBot: string
  histogram: string
  histogramDescription: string
  histogramSummary: string
  affected: string
  passed: string
  userAgents: string
  userAgent: string
  requests: string
  score: string
  classes: Record<"automated" | "likely" | "human" | "verified", string>
  empty: string
}

export const BOT_PROTECTION_LABELS: BotProtectionLabels = {
  title: "Bot protection",
  description:
    "Scores every request from 1 (automated) to 99 (a person) from its headers and TLS fingerprint.",
  enabled: "Bot protection on",
  challenge: "Challenge",
  challenges: {
    js: {
      label: "JavaScript challenge",
      description: "Invisible; browsers run a short script once.",
    },
    captcha: {
      label: "Captcha",
      description:
        "A visual puzzle; stops headless browsers, costs conversions.",
    },
    pow: {
      label: "Proof of work",
      description:
        "Browsers solve a hash puzzle once (clearance cookie, 30 minutes). No third party.",
    },
  },
  threshold: "Score threshold",
  thresholdHint: "Requests scoring below {value} get the action.",
  action: "Action below the threshold",
  actions: { challenge: "Challenge", block: "Block", log: "Log only" },
  verifiedBots: "Verified bots",
  verifiedBotsDescription:
    "Crawlers verified by reverse and forward DNS pass even with a low score.",
  allowBot: "Allow {name}",
  histogram: "Bot score distribution",
  histogramDescription: "Requests per score bucket, last 24 hours",
  histogramSummary:
    "{affected} of {total} requests score below the threshold of {threshold}",
  affected: "Below threshold",
  passed: "Passed",
  userAgents: "Top user agents",
  userAgent: "User agent",
  requests: "Requests",
  score: "Score",
  classes: {
    automated: "Automated",
    likely: "Likely automated",
    human: "Likely human",
    verified: "Verified bot",
  },
  empty: "No requests",
}

const CHALLENGE_ICON = {
  js: CpuIcon,
  captcha: PuzzleIcon,
  pow: ScanEyeIcon,
} satisfies Record<BotChallenge, React.ElementType>

function scoreClass(ua: BotUserAgent) {
  if (ua.verified) return "verified" as const
  if (ua.score < 30) return "automated" as const
  if (ua.score < 70) return "likely" as const
  return "human" as const
}

const CLASS_TONE: Record<ReturnType<typeof scoreClass>, Tone> = {
  verified: "info",
  automated: "danger",
  likely: "warning",
  human: "success",
}

const CLASS_ICON = {
  verified: BadgeCheckIcon,
  automated: BotIcon,
  likely: BotIcon,
  human: UserIcon,
} satisfies Record<ReturnType<typeof scoreClass>, React.ElementType>

/** Bars of requests per score bucket; buckets below the threshold in another chart colour. */
function ScoreHistogram({
  buckets,
  threshold,
  locale,
  labels,
}: {
  buckets: number[]
  threshold: number
  locale: string
  labels: BotProtectionLabels
}) {
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const compact = new Intl.NumberFormat(locale ?? "en-US", {
    notation: "compact",
  })
  const size = 100 / buckets.length
  const max = Math.max(1, ...buckets)
  const total = buckets.reduce((s, v) => s + v, 0)
  // Share of each bucket below the threshold (linear within a bucket).
  const below = (i: number) =>
    Math.max(0, Math.min(1, (threshold - i * size) / size))
  const affected = Math.round(buckets.reduce((s, v, i) => s + v * below(i), 0))
  const W = 400
  const H = 140
  const bw = W / buckets.length
  return (
    <figure className="m-0 flex flex-col gap-2">
      <svg
        viewBox={`0 0 ${W} ${H + 18}`}
        role="img"
        aria-label={fillLabel(labels.histogramSummary, {
          affected: number.format(affected),
          total: number.format(total),
          threshold,
        })}
        className="h-auto w-full"
      >
        {buckets.map((v, i) => {
          const h = (v / max) * H
          const share = below(i)
          return (
            <g key={i}>
              <rect
                x={i * bw + 2}
                y={H - h}
                width={bw - 4}
                height={h}
                rx={2}
                fill="var(--chart-1)"
              />
              {share > 0 && (
                <rect
                  x={i * bw + 2}
                  y={H - h}
                  width={(bw - 4) * share}
                  height={h}
                  rx={2}
                  fill="var(--chart-5)"
                />
              )}
              <text
                x={i * bw + bw / 2}
                y={H + 13}
                textAnchor="middle"
                className="fill-muted-foreground text-[10px]"
              >
                {Math.round(i * size) + 1}
              </text>
              {v > 0 && h > 14 && (
                <text
                  x={i * bw + bw / 2}
                  y={H - h + 11}
                  textAnchor="middle"
                  className="fill-background text-[9px] font-medium"
                >
                  {compact.format(v)}
                </text>
              )}
            </g>
          )
        })}
        <line
          x1={(threshold / 100) * W}
          x2={(threshold / 100) * W}
          y1={0}
          y2={H}
          stroke="var(--foreground)"
          strokeDasharray="3 3"
        />
      </svg>
      <figcaption className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <span aria-hidden className="size-2 rounded-sm bg-[var(--chart-5)]" />
          {labels.affected} {number.format(affected)}
        </span>
        <span className="inline-flex items-center gap-1">
          <span aria-hidden className="size-2 rounded-sm bg-[var(--chart-1)]" />
          {labels.passed} {number.format(total - affected)}
        </span>
      </figcaption>
    </figure>
  )
}

/**
 * Bot protection settings and insight: the challenge type (JavaScript challenge, captcha, proof
 * of work), the bot-score threshold and its action, an allowlist of verified bots, a histogram
 * of bot scores with the threshold drawn in, and the top user agents with their score. Controlled:
 * `settings` comes in, every change goes out through `onChange`.
 */
export function BotProtection({
  settings,
  onChange,
  histogram,
  userAgents = [],
  locale = "en-US",
  labels: custom,
  className,
}: {
  settings: BotProtectionSettings
  onChange?: (settings: BotProtectionSettings) => void
  /** Requests per score bucket, equal-width buckets from 1 to 99. */
  histogram: number[]
  userAgents?: BotUserAgent[]
  locale?: string
  labels?: Partial<BotProtectionLabels>
  className?: string
}) {
  const labels = { ...BOT_PROTECTION_LABELS, ...custom }
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const id = React.useId()
  const set = (patch: Partial<BotProtectionSettings>) =>
    onChange?.({ ...settings, ...patch })
  const disabled = !onChange || !settings.enabled

  return (
    <div
      data-slot="bot-protection"
      className={cn("grid grid-cols-1 gap-4 xl:grid-cols-2", className)}
    >
      <Card>
        <CardHeader className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>{labels.title}</CardTitle>
            <CardDescription>{labels.description}</CardDescription>
          </div>
          <Switch
            checked={settings.enabled}
            disabled={!onChange}
            aria-label={labels.enabled}
            onCheckedChange={(on) => set({ enabled: on })}
          />
        </CardHeader>
        <CardContent
          className={cn(
            "flex flex-col gap-5",
            !settings.enabled && "opacity-60"
          )}
        >
          <fieldset className="flex flex-col gap-2" disabled={disabled}>
            <legend className="mb-1 text-sm font-medium">
              {labels.challenge}
            </legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {(Object.keys(labels.challenges) as BotChallenge[]).map((c) => {
                const Icon = CHALLENGE_ICON[c]
                const on = settings.challenge === c
                return (
                  <label
                    key={c}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1 rounded-lg border p-3 text-sm has-focus-visible:ring-2 has-focus-visible:ring-ring",
                      on && "border-primary bg-primary/5"
                    )}
                  >
                    <input
                      type="radio"
                      name={`${id}-challenge`}
                      value={c}
                      checked={on}
                      onChange={() => set({ challenge: c })}
                      className="sr-only"
                    />
                    <span className="flex items-center gap-1.5 font-medium">
                      <Icon className="size-4" aria-hidden />
                      {labels.challenges[c].label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {labels.challenges[c].description}
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-sm">
                <span id={`${id}-threshold`} className="font-medium">
                  {labels.threshold}
                </span>
                <span className="font-mono tabular-nums">
                  {settings.threshold}
                </span>
              </div>
              <Slider
                locale={locale ?? "en-US"}
                aria-labelledby={`${id}-threshold`}
                min={1}
                max={99}
                value={[settings.threshold]}
                disabled={disabled}
                onValueChange={(v) =>
                  set({
                    threshold: Array.isArray(v) ? (v[0] ?? 30) : (v as number),
                  })
                }
              />
              <p className="text-xs text-muted-foreground">
                {fillLabel(labels.thresholdHint, { value: settings.threshold })}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor={`${id}-action`} className="text-sm font-medium">
                {labels.action}
              </label>
              <NativeSelect
                id={`${id}-action`}
                value={settings.action}
                disabled={disabled}
                onChange={(e) => set({ action: e.target.value as BotAction })}
              >
                {(Object.keys(labels.actions) as BotAction[]).map((a) => (
                  <NativeSelectOption key={a} value={a}>
                    {labels.actions[a]}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          </div>
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-medium">{labels.verifiedBots}</h3>
            <p className="text-xs text-muted-foreground">
              {labels.verifiedBotsDescription}
            </p>
            <ul className="grid gap-x-4 sm:grid-cols-2">
              {settings.verifiedBots.map((b) => (
                <li
                  key={b.id}
                  className="flex items-center justify-between gap-2 border-b py-1.5 text-sm last:border-b-0"
                >
                  <span className="min-w-0">
                    <span className="block truncate">{b.name}</span>
                    {b.category && (
                      <span className="block text-xs text-muted-foreground">
                        {b.category}
                      </span>
                    )}
                  </span>
                  <Switch
                    size="sm"
                    checked={b.allowed}
                    disabled={disabled}
                    aria-label={fillLabel(labels.allowBot, { name: b.name })}
                    onCheckedChange={(on) =>
                      set({
                        verifiedBots: settings.verifiedBots.map((x) =>
                          x.id === b.id ? { ...x, allowed: on } : x
                        ),
                      })
                    }
                  />
                </li>
              ))}
            </ul>
          </section>
        </CardContent>
      </Card>
      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>{labels.histogram}</CardTitle>
            <CardDescription>{labels.histogramDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <ScoreHistogram
              buckets={histogram}
              threshold={settings.threshold}
              locale={locale}
              labels={labels}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{labels.userAgents}</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{labels.userAgent}</TableHead>
                  <TableHead className="text-right">
                    {labels.requests}
                  </TableHead>
                  <TableHead>{labels.score}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {userAgents.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="h-16 text-center text-muted-foreground"
                    >
                      {labels.empty}
                    </TableCell>
                  </TableRow>
                )}
                {userAgents.map((ua) => {
                  const cls = scoreClass(ua)
                  return (
                    <TableRow key={ua.userAgent}>
                      <TableCell
                        className="max-w-80 truncate font-mono text-xs"
                        title={ua.userAgent}
                      >
                        {ua.userAgent}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {number.format(ua.requests)}
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center gap-2">
                          <span className="w-6 text-right font-mono text-xs tabular-nums">
                            {ua.score}
                          </span>
                          <ToneBadge
                            tone={CLASS_TONE[cls]}
                            icon={CLASS_ICON[cls]}
                            className="whitespace-nowrap"
                          >
                            {cls === "verified" && ua.verified
                              ? ua.verified
                              : labels.classes[cls]}
                          </ToneBadge>
                        </span>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
