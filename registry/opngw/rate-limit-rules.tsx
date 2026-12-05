"use client"

import * as React from "react"
import {
  EyeIcon,
  GaugeIcon,
  PencilIcon,
  PlusIcon,
  PuzzleIcon,
  ShieldBanIcon,
  Trash2Icon,
} from "lucide-react"

import { ToneBadge } from "@/components/opngw/security-badges"
import { fillLabel, isCidr, isIP } from "@/components/opngw/security-format"
import type { Tone } from "@/components/opngw/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** What happens above the limit. */
export type RateLimitAction = "block" | "challenge" | "log"

/** What the counter is kept per. */
export type RateLimitKey = "ip" | "credential" | "route"

/** Which requests a rule counts. All given conditions must match. */
export interface RateLimitMatch {
  /** A path or a prefix with a trailing `*`. */
  path: string
  /** Empty or missing for all methods. */
  methods?: string[]
  header?: { name: string; value: string }
  /** An address or CIDR range the client must be in. */
  ip?: string
}

/** One bucket of a rule's chart: requests allowed and requests over the limit. */
export interface RateLimitStat {
  at: number
  allowed: number
  hits: number
}

/** A rate-limit rule. */
export interface RateLimitRule {
  id: string
  name: string
  enabled: boolean
  match: RateLimitMatch
  key: RateLimitKey
  /** Requests per window. */
  threshold: number
  /** Window length in seconds (1 s – 1 day). */
  windowSeconds: number
  /** Extra requests allowed in a short burst on top of the threshold. */
  burst: number
  action: RateLimitAction
  stats?: RateLimitStat[]
}

/** A rule as the editor saves it (without stats; no id for a new one). */
export type RateLimitRuleInput = Omit<RateLimitRule, "id" | "stats"> & {
  id?: string
}

/** The texts of the rate-limit rules. */
export interface RateLimitRulesLabels {
  add: string
  edit: string
  editOne: string
  delete: string
  deleteOne: string
  toggle: string
  actions: Record<RateLimitAction, string>
  keys: Record<RateLimitKey, string>
  allMethods: string
  summary: string
  burst: string
  chart: string
  chartSummary: string
  allowed: string
  limited: string
  empty: string
  newTitle: string
  editTitle: string
  description: string
  name: string
  path: string
  pathHint: string
  methods: string
  headerName: string
  headerValue: string
  ip: string
  ipHint: string
  key: string
  threshold: string
  window: string
  windowUnit: string
  burstLabel: string
  action: string
  preview: string
  previewText: string
  previewBurst: string
  previewHeader: string
  cancel: string
  save: string
  errors: {
    name: string
    path: string
    threshold: string
    window: string
    burst: string
    ip: string
    header: string
  }
}

export const RATE_LIMIT_RULES_LABELS: RateLimitRulesLabels = {
  add: "New rule",
  edit: "Edit",
  editOne: "Edit {name}",
  delete: "Delete",
  deleteOne: "Delete {name}",
  toggle: "Enable {name}",
  actions: { block: "Block", challenge: "Challenge", log: "Log only" },
  keys: { ip: "client IP", credential: "credential", route: "route" },
  allMethods: "any method",
  summary: "{threshold} per {window} per {key}",
  burst: "burst {burst}",
  chart: "Requests over 24 hours",
  chartSummary:
    "{name}: {allowed} requests allowed, {limited} over the limit in {count} buckets",
  allowed: "Allowed",
  limited: "Over the limit",
  empty: "No rate-limit rules yet",
  newTitle: "New rate-limit rule",
  editTitle: "Edit rate-limit rule",
  description:
    "Counts matching requests per key in a sliding window; above the threshold plus burst the action applies.",
  name: "Name",
  path: "Path",
  pathHint: "Exact path, or a prefix ending in *",
  methods: "Methods",
  headerName: "Header (optional)",
  headerValue: "Header value",
  ip: "Client IP or range (optional)",
  ipHint: "Only count clients in this address or range",
  key: "Count per",
  threshold: "Threshold",
  window: "Window",
  windowUnit: "seconds",
  burstLabel: "Burst",
  action: "Action",
  preview: "Preview",
  previewText:
    "Allows {threshold} requests ({method}) to {path} per {window} per {key}, then {action}.",
  previewBurst: " Short bursts of up to {burst} more are tolerated.",
  previewHeader: "Responses carry:",
  cancel: "Cancel",
  save: "Save rule",
  errors: {
    name: "Give the rule a name.",
    path: "Start the path with /; * only at the end.",
    threshold: "Enter a whole number from 1 to 1,000,000.",
    window: "Enter 1 to 86,400 seconds (one day).",
    burst: "Enter 0 or more, at most ten times the threshold.",
    ip: "Enter an IP address or a CIDR range.",
    header: "Give the header a name and a value, or leave both empty.",
  },
}

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]

const ACTION_TONE: Record<RateLimitAction, Tone> = {
  block: "danger",
  challenge: "warning",
  log: "info",
}

const ACTION_ICON = {
  block: ShieldBanIcon,
  challenge: PuzzleIcon,
  log: EyeIcon,
} satisfies Record<RateLimitAction, React.ElementType>

/** "60 s", "5 min", "1 h" in `locale`. */
function formatWindow(seconds: number, locale: string) {
  const unit =
    seconds % 3_600 === 0
      ? ["hour", seconds / 3_600]
      : seconds % 60 === 0
        ? ["minute", seconds / 60]
        : ["second", seconds]
  return new Intl.NumberFormat(locale ?? "en-US", {
    style: "unit",
    unit: unit[0] as string,
    unitDisplay: "short",
  }).format(unit[1] as number)
}

/** The validation errors of a rule draft, by field. */
export function validateRateLimitRule(
  rule: RateLimitRuleInput,
  labels: RateLimitRulesLabels["errors"] = RATE_LIMIT_RULES_LABELS.errors
) {
  const errors: Partial<Record<keyof RateLimitRulesLabels["errors"], string>> =
    {}
  if (!rule.name.trim()) errors.name = labels.name
  if (!/^\/[^*\s]*\*?$/.test(rule.match.path)) errors.path = labels.path
  if (
    !Number.isInteger(rule.threshold) ||
    rule.threshold < 1 ||
    rule.threshold > 1_000_000
  )
    errors.threshold = labels.threshold
  if (
    !Number.isInteger(rule.windowSeconds) ||
    rule.windowSeconds < 1 ||
    rule.windowSeconds > 86_400
  )
    errors.window = labels.window
  if (
    !Number.isInteger(rule.burst) ||
    rule.burst < 0 ||
    (Number.isInteger(rule.threshold) && rule.burst > rule.threshold * 10)
  )
    errors.burst = labels.burst
  if (rule.match.ip && !isIP(rule.match.ip) && !isCidr(rule.match.ip))
    errors.ip = labels.ip
  const h = rule.match.header
  if (h && (!!h.name.trim() !== !!h.value.trim() || /\s/.test(h.name.trim())))
    errors.header = labels.header
  return errors
}

/** Stacked bars of allowed and limited requests per bucket. */
function RuleChart({
  rule,
  locale,
  labels,
}: {
  rule: RateLimitRule
  locale: string
  labels: RateLimitRulesLabels
}) {
  const stats = rule.stats ?? []
  if (!stats.length) return null
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const max = Math.max(1, ...stats.map((s) => s.allowed + s.hits))
  const W = 240
  const H = 48
  const bw = W / stats.length
  const sum = (k: "allowed" | "hits") => stats.reduce((s, x) => s + x[k], 0)
  return (
    <figure className="m-0 flex flex-col gap-1">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={fillLabel(labels.chartSummary, {
          name: rule.name,
          allowed: number.format(sum("allowed")),
          limited: number.format(sum("hits")),
          count: stats.length,
        })}
        className="h-12 w-full"
      >
        {stats.map((s, i) => {
          const ha = (s.allowed / max) * H
          const hh = (s.hits / max) * H
          return (
            <g key={s.at}>
              <rect
                x={i * bw + 0.5}
                y={H - ha}
                width={bw - 1}
                height={ha}
                fill="var(--chart-1)"
                opacity={0.55}
              />
              <rect
                x={i * bw + 0.5}
                y={H - ha - hh}
                width={bw - 1}
                height={hh}
                fill="var(--chart-5)"
              />
            </g>
          )
        })}
      </svg>
      <figcaption className="flex gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <span
            aria-hidden
            className="size-2 rounded-sm bg-[var(--chart-1)] opacity-55"
          />
          {labels.allowed} {number.format(sum("allowed"))}
        </span>
        <span className="inline-flex items-center gap-1">
          <span aria-hidden className="size-2 rounded-sm bg-[var(--chart-5)]" />
          {labels.limited} {number.format(sum("hits"))}
        </span>
      </figcaption>
    </figure>
  )
}

function emptyRule(): RateLimitRuleInput {
  return {
    name: "",
    enabled: true,
    match: { path: "/", methods: [] },
    key: "ip",
    threshold: 100,
    windowSeconds: 60,
    burst: 0,
    action: "block",
  }
}

function RuleEditor({
  initial,
  onSave,
  onCancel,
  locale,
  labels,
}: {
  initial: RateLimitRuleInput
  onSave: (rule: RateLimitRuleInput) => void
  onCancel: () => void
  locale: string
  labels: RateLimitRulesLabels
}) {
  const id = React.useId()
  const [rule, setRule] = React.useState(initial)
  const [threshold, setThreshold] = React.useState(String(initial.threshold))
  const [windowText, setWindowText] = React.useState(
    String(initial.windowSeconds)
  )
  const [burst, setBurst] = React.useState(String(initial.burst))
  const [submitted, setSubmitted] = React.useState(false)
  const draft: RateLimitRuleInput = {
    ...rule,
    threshold: Number(threshold),
    windowSeconds: Number(windowText),
    burst: Number(burst),
    match: {
      ...rule.match,
      header:
        rule.match.header?.name || rule.match.header?.value
          ? rule.match.header
          : undefined,
      ip: rule.match.ip?.trim() || undefined,
    },
  }
  const errors = validateRateLimitRule(draft, labels.errors)
  const valid = Object.keys(errors).length === 0
  const err = (k: keyof typeof errors) =>
    submitted || k in touchedFields(rule, initial, threshold, windowText, burst)
      ? errors[k]
      : undefined
  const set = (patch: Partial<RateLimitRuleInput>) =>
    setRule((r) => ({ ...r, ...patch }))
  const setMatch = (patch: Partial<RateLimitMatch>) =>
    setRule((r) => ({ ...r, match: { ...r.match, ...patch } }))
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const methods = draft.match.methods ?? []

  const field = (
    key: keyof typeof errors | undefined,
    label: string,
    control: React.ReactNode,
    hint?: string,
    className?: string
  ) => {
    const message = key ? err(key) : undefined
    return (
      <div className={cn("flex flex-col gap-1", className)}>
        <label htmlFor={`${id}-${label}`} className="text-sm font-medium">
          {label}
        </label>
        {control}
        {message ? (
          <p role="alert" className="text-xs text-destructive">
            {message}
          </p>
        ) : (
          hint && <p className="text-xs text-muted-foreground">{hint}</p>
        )}
      </div>
    )
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        setSubmitted(true)
        if (valid) onSave(draft)
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {field(
          "name",
          labels.name,
          <Input
            id={`${id}-${labels.name}`}
            value={rule.name}
            aria-invalid={!!err("name") || undefined}
            onChange={(e) => set({ name: e.target.value })}
          />
        )}
        {field(
          "path",
          labels.path,
          <Input
            id={`${id}-${labels.path}`}
            value={rule.match.path}
            className="font-mono"
            aria-invalid={!!err("path") || undefined}
            onChange={(e) => setMatch({ path: e.target.value })}
          />,
          labels.pathHint
        )}
      </div>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1 text-sm font-medium">{labels.methods}</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {METHODS.map((m) => (
            <label key={m} className="inline-flex items-center gap-1.5 text-sm">
              <Checkbox
                checked={methods.includes(m)}
                onCheckedChange={(on) =>
                  setMatch({
                    methods: on
                      ? [...methods, m]
                      : methods.filter((x) => x !== m),
                  })
                }
              />
              <span className="font-mono text-xs">{m}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-3">
        {field(
          "header",
          labels.headerName,
          <Input
            id={`${id}-${labels.headerName}`}
            value={rule.match.header?.name ?? ""}
            className="font-mono"
            placeholder="x-api-client"
            aria-invalid={!!err("header") || undefined}
            onChange={(e) =>
              setMatch({
                header: {
                  name: e.target.value,
                  value: rule.match.header?.value ?? "",
                },
              })
            }
          />
        )}
        {field(
          undefined,
          labels.headerValue,
          <Input
            id={`${id}-${labels.headerValue}`}
            value={rule.match.header?.value ?? ""}
            className="font-mono"
            onChange={(e) =>
              setMatch({
                header: {
                  name: rule.match.header?.name ?? "",
                  value: e.target.value,
                },
              })
            }
          />
        )}
        {field(
          "ip",
          labels.ip,
          <Input
            id={`${id}-${labels.ip}`}
            value={rule.match.ip ?? ""}
            className="font-mono"
            placeholder="198.51.100.0/24"
            aria-invalid={!!err("ip") || undefined}
            onChange={(e) => setMatch({ ip: e.target.value })}
          />,
          labels.ipHint
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-5">
        {field(
          undefined,
          labels.key,
          <NativeSelect
            id={`${id}-${labels.key}`}
            value={rule.key}
            onChange={(e) => set({ key: e.target.value as RateLimitKey })}
          >
            {(Object.keys(labels.keys) as RateLimitKey[]).map((k) => (
              <NativeSelectOption key={k} value={k}>
                {labels.keys[k]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        )}
        {field(
          "threshold",
          labels.threshold,
          <Input
            id={`${id}-${labels.threshold}`}
            inputMode="numeric"
            value={threshold}
            className="tabular-nums"
            aria-invalid={!!err("threshold") || undefined}
            onChange={(e) => setThreshold(e.target.value)}
          />
        )}
        {field(
          "window",
          labels.window,
          <Input
            id={`${id}-${labels.window}`}
            inputMode="numeric"
            value={windowText}
            className="tabular-nums"
            aria-invalid={!!err("window") || undefined}
            onChange={(e) => setWindowText(e.target.value)}
          />,
          labels.windowUnit
        )}
        {field(
          "burst",
          labels.burstLabel,
          <Input
            id={`${id}-${labels.burstLabel}`}
            inputMode="numeric"
            value={burst}
            className="tabular-nums"
            aria-invalid={!!err("burst") || undefined}
            onChange={(e) => setBurst(e.target.value)}
          />
        )}
        {field(
          undefined,
          labels.action,
          <NativeSelect
            id={`${id}-${labels.action}`}
            value={rule.action}
            onChange={(e) => set({ action: e.target.value as RateLimitAction })}
          >
            {(Object.keys(labels.actions) as RateLimitAction[]).map((a) => (
              <NativeSelectOption key={a} value={a}>
                {labels.actions[a]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        )}
      </div>
      <section
        aria-label={labels.preview}
        aria-live="polite"
        className="flex flex-col gap-2 rounded-md border bg-muted/40 p-3 text-sm"
      >
        <h4 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {labels.preview}
        </h4>
        {valid ? (
          <>
            <p>
              {fillLabel(labels.previewText, {
                threshold: number.format(draft.threshold),
                method: methods.length ? methods.join("/") : labels.allMethods,
                path: draft.match.path,
                window: formatWindow(draft.windowSeconds, locale),
                key: labels.keys[draft.key],
                action: labels.actions[draft.action].toLowerCase(),
              })}
              {draft.burst > 0 &&
                fillLabel(labels.previewBurst, {
                  burst: number.format(draft.burst),
                })}
            </p>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">
                {labels.previewHeader}
              </span>
              <code className="font-mono text-xs break-all">
                RateLimit-Policy: &quot;{draft.key}&quot;;q={draft.threshold};w=
                {draft.windowSeconds}
              </code>
            </div>
          </>
        ) : (
          <p className="text-muted-foreground">{Object.values(errors)[0]}</p>
        )}
      </section>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button type="submit">{labels.save}</Button>
      </DialogFooter>
    </form>
  )
}

/** Fields that differ from their initial value, to show their errors before submit. */
function touchedFields(
  rule: RateLimitRuleInput,
  initial: RateLimitRuleInput,
  threshold: string,
  windowText: string,
  burst: string
) {
  const t: Record<string, true> = {}
  if (rule.name !== initial.name) t.name = true
  if (rule.match.path !== initial.match.path) t.path = true
  if (threshold !== String(initial.threshold)) t.threshold = true
  if (windowText !== String(initial.windowSeconds)) t.window = true
  if (burst !== String(initial.burst)) t.burst = true
  if ((rule.match.ip ?? "") !== (initial.match.ip ?? "")) t.ip = true
  if (
    (rule.match.header?.name ?? "") !== (initial.match.header?.name ?? "") ||
    (rule.match.header?.value ?? "") !== (initial.match.header?.value ?? "")
  )
    t.header = true
  return t
}

/**
 * Rate-limit rules by path, method, header and client IP with threshold, window, burst and an
 * action (block, challenge, log), each with a chart of allowed requests vs. requests over the
 * limit. The editor validates every field (also against opngw's 1 s – 1 day window) and previews
 * the rule as a sentence and as its `RateLimit-Policy` header. Saves go out through `onSave`.
 */
export function RateLimitRules({
  rules,
  onSave,
  onDelete,
  onToggle,
  locale = "en-US",
  labels: custom,
  className,
}: {
  rules: RateLimitRule[]
  onSave?: (rule: RateLimitRuleInput) => void
  onDelete?: (id: string) => void
  onToggle?: (id: string, enabled: boolean) => void
  locale?: string
  labels?: Partial<RateLimitRulesLabels>
  className?: string
}) {
  const labels = { ...RATE_LIMIT_RULES_LABELS, ...custom }
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const [editing, setEditing] = React.useState<RateLimitRuleInput>()

  return (
    <div
      data-slot="rate-limit-rules"
      className={cn("flex flex-col gap-3", className)}
    >
      {onSave && (
        <Button className="self-end" onClick={() => setEditing(emptyRule())}>
          <PlusIcon />
          {labels.add}
        </Button>
      )}
      {rules.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      )}
      <ul className="grid gap-3 lg:grid-cols-2">
        {rules.map((r) => {
          const Icon = ACTION_ICON[r.action]
          return (
            <li key={r.id}>
              <Card
                className={cn(
                  "h-full gap-3 p-4",
                  !r.enabled && "text-muted-foreground"
                )}
              >
                <div className="flex items-start gap-3">
                  <GaugeIcon
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{r.name}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline" className="font-mono">
                        {(r.match.methods?.length
                          ? r.match.methods.join(",")
                          : labels.allMethods) +
                          " " +
                          r.match.path}
                      </Badge>
                      {r.match.header && (
                        <Badge variant="outline" className="font-mono">
                          {r.match.header.name}: {r.match.header.value}
                        </Badge>
                      )}
                      {r.match.ip && (
                        <Badge variant="outline" className="font-mono">
                          {r.match.ip}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Switch
                    checked={r.enabled}
                    disabled={!onToggle}
                    aria-label={fillLabel(labels.toggle, { name: r.name })}
                    onCheckedChange={(on) => onToggle?.(r.id, on)}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="tabular-nums">
                    {fillLabel(labels.summary, {
                      threshold: number.format(r.threshold),
                      window: formatWindow(r.windowSeconds, locale),
                      key: labels.keys[r.key],
                    })}
                    {r.burst > 0 &&
                      `, ${fillLabel(labels.burst, { burst: number.format(r.burst) })}`}
                  </span>
                  <ToneBadge tone={ACTION_TONE[r.action]} icon={Icon}>
                    {labels.actions[r.action]}
                  </ToneBadge>
                </div>
                <RuleChart rule={r} locale={locale} labels={labels} />
                {(onSave || onDelete) && (
                  <div className="flex justify-end gap-1">
                    {onSave && (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={fillLabel(labels.editOne, { name: r.name })}
                        onClick={() => setEditing(r)}
                      >
                        <PencilIcon />
                        {labels.edit}
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        aria-label={fillLabel(labels.deleteOne, {
                          name: r.name,
                        })}
                        onClick={() => onDelete(r.id)}
                      >
                        <Trash2Icon />
                        {labels.delete}
                      </Button>
                    )}
                  </div>
                )}
              </Card>
            </li>
          )
        })}
      </ul>
      {onSave && (
        <Dialog
          open={!!editing}
          onOpenChange={(open) => !open && setEditing(undefined)}
        >
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editing?.id ? labels.editTitle : labels.newTitle}
              </DialogTitle>
              <DialogDescription>{labels.description}</DialogDescription>
            </DialogHeader>
            {editing && (
              <RuleEditor
                key={editing.id ?? "new"}
                initial={editing}
                locale={locale}
                labels={labels}
                onCancel={() => setEditing(undefined)}
                onSave={(rule) => {
                  onSave(rule)
                  setEditing(undefined)
                }}
              />
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
