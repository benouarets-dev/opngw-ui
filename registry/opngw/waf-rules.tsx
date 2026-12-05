"use client"

import * as React from "react"
import {
  CircleOffIcon,
  EyeIcon,
  FlaskConicalIcon,
  Loader2Icon,
  PlusIcon,
  ShieldBanIcon,
  ShieldCheckIcon,
  Trash2Icon,
} from "lucide-react"

import {
  ICON_TONE,
  SEVERITY_LABELS,
  SeverityBadge,
  ToneBadge,
} from "@/components/opngw/security-badges"
import {
  fillLabel,
  formatDateTime,
  type SecuritySeverity,
} from "@/components/opngw/security-format"
import type { Tone } from "@/components/opngw/status-badge"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** How a rule set acts: not at all, record only, or block. */
export type WafMode = "off" | "detect" | "block"

/** One rule of a rule set with its hits in the period shown. */
export interface WafRule {
  id: string
  name: string
  /** sqli, xss, cmdi, lfi, ssrf, protocol, custom … */
  category: string
  severity: SecuritySeverity
  hits: number
}

/** A set of rules with one mode. */
export interface WafRuleSet {
  id: string
  name: string
  description?: string
  mode: WafMode
  rules: WafRule[]
}

/**
 * A false-positive exclusion: the rule does not apply below `path` (a prefix), optionally only
 * to one request part (`arg:q`, `body:comment`, `cookie:session`, `header:x-token`).
 */
export interface WafExclusion {
  id: string
  ruleId: string
  path: string
  location?: string
  comment?: string
}

/** A virtual patch for a known CVE. */
export interface VirtualPatch {
  id: string
  cve: string
  name: string
  severity: SecuritySeverity
  enabled: boolean
  hits: number
}

/** A rule that matched a request part. */
export interface WafMatch {
  ruleId: string
  ruleName: string
  /** `request-line`, `header:user-agent`, `arg:q`, `body`, `body:note` … */
  location: string
  /** The matched text, highlighted where it occurs. */
  value: string
}

/** A request with its matches, for the inspector. */
export interface InspectedRequest {
  id?: string
  at?: number
  method: string
  url: string
  clientIp?: string
  headers: [string, string][]
  body?: string
  verdict: WafVerdict["verdict"]
  matches: WafMatch[]
}

/** The answer of the test-request tool. */
export interface WafVerdict {
  verdict: "allow" | "detect" | "block"
  status?: number
  matches: WafMatch[]
  durationMicros?: number
}

/** The texts of the WAF rules. */
export interface WafRulesLabels {
  ruleSets: string
  patches: string
  exclusions: string
  inspector: string
  test: string
  mode: string
  modes: Record<WafMode, string>
  rule: string
  category: string
  severity: string
  hits: string
  exclude: string
  excludeRule: string
  cve: string
  name: string
  enabled: string
  enablePatch: string
  path: string
  location: string
  locationPlaceholder: string
  comment: string
  add: string
  remove: string
  pathError: string
  locationError: string
  ruleError: string
  noExclusions: string
  verdicts: Record<WafVerdict["verdict"], string>
  request: string
  headers: string
  body: string
  matched: string
  matchedAt: string
  noMatches: string
  testDescription: string
  testInput: string
  testSubmit: string
  testing: string
  testResult: string
  testInvalid: string
  severities: Record<SecuritySeverity, string>
}

export const WAF_RULES_LABELS: WafRulesLabels = {
  ruleSets: "Rule sets",
  patches: "Virtual patching",
  exclusions: "Exclusions",
  inspector: "Request inspector",
  test: "Test request",
  mode: "Mode of {name}",
  modes: { off: "Off", detect: "Detect", block: "Block" },
  rule: "Rule",
  category: "Category",
  severity: "Severity",
  hits: "Hits",
  exclude: "Exclude",
  excludeRule: "Add an exclusion for {rule}",
  cve: "CVE",
  name: "Name",
  enabled: "Enabled",
  enablePatch: "Enable the patch for {cve}",
  path: "Path prefix",
  location: "Request part",
  locationPlaceholder: "arg:q, body:comment, cookie:x, header:x (optional)",
  comment: "Comment",
  add: "Add exclusion",
  remove: "Remove exclusion of {rule} on {path}",
  pathError: "Start the path with /.",
  locationError: "Use arg:, body:, cookie: or header: followed by a name.",
  ruleError: "Choose a rule.",
  noExclusions: "No exclusions",
  verdicts: { allow: "Allowed", detect: "Detected", block: "Blocked" },
  request: "Request",
  headers: "Headers",
  body: "Body",
  matched: "Matched rules",
  matchedAt: "in {location}",
  noMatches: "No rule matched",
  testDescription:
    "Paste a raw HTTP request (request line, headers, blank line, body) to see what the WAF would do.",
  testInput: "Raw request",
  testSubmit: "Test",
  testing: "Testing…",
  testResult: "{verdict} with {status} in {micros} µs",
  testInvalid: "Start with a request line like GET /path HTTP/1.1.",
  severities: SEVERITY_LABELS,
}

const MODE_ICON = {
  off: CircleOffIcon,
  detect: EyeIcon,
  block: ShieldBanIcon,
} satisfies Record<WafMode, React.ElementType>

const VERDICT_TONE: Record<WafVerdict["verdict"], Tone> = {
  allow: "success",
  detect: "warning",
  block: "danger",
}

const VERDICT_ICON = {
  allow: ShieldCheckIcon,
  detect: EyeIcon,
  block: ShieldBanIcon,
} satisfies Record<WafVerdict["verdict"], React.ElementType>

const LOCATION = /^(arg|body|cookie|header):[\w.\-[\]]+$/i

/** A segmented radio group for the mode of a rule set. */
function ModeSwitch({
  value,
  onChange,
  label,
  labels,
}: {
  value: WafMode
  onChange?: (mode: WafMode) => void
  label: string
  labels: Record<WafMode, string>
}) {
  const modes: WafMode[] = ["off", "detect", "block"]
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex rounded-lg bg-muted p-0.5"
      onKeyDown={(e) => {
        if (!onChange || !["ArrowLeft", "ArrowRight"].includes(e.key)) return
        e.preventDefault()
        const i = modes.indexOf(value)
        const next =
          modes[(i + (e.key === "ArrowRight" ? 1 : 2)) % modes.length]
        onChange(next)
        const group = e.currentTarget
        requestAnimationFrame(() =>
          group
            .querySelector<HTMLButtonElement>(`[data-mode="${next}"]`)
            ?.focus()
        )
      }}
    >
      {modes.map((m) => {
        const Icon = MODE_ICON[m]
        const on = m === value
        return (
          <button
            key={m}
            type="button"
            role="radio"
            data-mode={m}
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            disabled={!onChange}
            onClick={() => onChange?.(m)}
            className={cn(
              "inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-medium text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
              on && "bg-background text-foreground shadow-sm"
            )}
          >
            <Icon
              className={cn(
                "size-3.5",
                on && m === "block" && ICON_TONE.danger,
                on && m === "detect" && ICON_TONE.info
              )}
              aria-hidden
            />
            {labels[m]}
          </button>
        )
      })}
    </div>
  )
}

/** Wraps every occurrence of the needles in `text` in a `<mark>`. */
function highlight(text: string, needles: string[]) {
  const found = needles.filter((n) => n && text.includes(n))
  if (!found.length) return text
  const escaped = found.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  const parts = text.split(new RegExp(`(${escaped.join("|")})`, "g"))
  return parts.map((p, i) =>
    found.includes(p) ? (
      <mark
        key={i}
        className="rounded-sm bg-destructive/20 px-0.5 text-foreground underline decoration-destructive decoration-wavy underline-offset-2"
      >
        {p}
      </mark>
    ) : (
      p
    )
  )
}

/** The matches that point at a location, matched by prefix (`body` covers `body:note`). */
const valuesAt = (matches: WafMatch[], test: (location: string) => boolean) =>
  matches.filter((m) => test(m.location.toLowerCase())).map((m) => m.value)

/**
 * A request with the parts that matched highlighted: the request line, each header and the body,
 * and the list of matched rules with their location. Used by the inspector and the test tool.
 */
export function RequestInspector({
  request,
  locale = "en-US",
  labels: custom,
}: {
  request: InspectedRequest
  locale?: string
  labels?: Partial<WafRulesLabels>
}) {
  const labels = { ...WAF_RULES_LABELS, ...custom }
  const { matches } = request
  const tone = VERDICT_TONE[request.verdict]
  const all = matches.map((m) => m.value)
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <ToneBadge tone={tone} icon={VERDICT_ICON[request.verdict]}>
            {labels.verdicts[request.verdict]}
          </ToneBadge>
          {request.clientIp && (
            <span className="font-mono text-xs">{request.clientIp}</span>
          )}
          {request.at && (
            <span className="text-xs text-muted-foreground">
              {formatDateTime(request.at, locale)}
            </span>
          )}
        </div>
        <section aria-label={labels.request}>
          <pre className="overflow-x-auto rounded-md border bg-muted/40 p-3 font-mono text-xs break-all whitespace-pre-wrap">
            <span className="font-semibold">{request.method}</span>{" "}
            {highlight(
              request.url,
              valuesAt(
                matches,
                (l) =>
                  l === "request-line" || l.startsWith("arg") || l === "path"
              ).concat(all)
            )}
          </pre>
        </section>
        <section className="flex flex-col gap-1.5">
          <h4 className="text-xs font-medium text-muted-foreground">
            {labels.headers}
          </h4>
          <dl className="overflow-x-auto rounded-md border font-mono text-xs">
            {request.headers.map(([name, value], i) => {
              const hit = valuesAt(
                matches,
                (l) => l === `header:${name.toLowerCase()}`
              )
              return (
                <div
                  key={`${name}-${i}`}
                  className={cn(
                    "flex gap-2 border-b px-3 py-1.5 last:border-b-0",
                    hit.length > 0 && "bg-destructive/5"
                  )}
                >
                  <dt className="shrink-0 text-muted-foreground">{name}:</dt>
                  <dd className="break-all">{highlight(value, hit)}</dd>
                </div>
              )
            })}
          </dl>
        </section>
        {request.body && (
          <section className="flex flex-col gap-1.5">
            <h4 className="text-xs font-medium text-muted-foreground">
              {labels.body}
            </h4>
            <pre className="overflow-x-auto rounded-md border bg-muted/40 p-3 font-mono text-xs break-all whitespace-pre-wrap">
              {highlight(
                request.body,
                valuesAt(matches, (l) => l.startsWith("body"))
              )}
            </pre>
          </section>
        )}
      </div>
      <section className="flex flex-col gap-2">
        <h4 className="text-xs font-medium text-muted-foreground">
          {labels.matched}
        </h4>
        {matches.length === 0 ? (
          <p className="text-sm text-muted-foreground">{labels.noMatches}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {matches.map((m, i) => (
              <li key={`${m.ruleId}-${i}`} className="rounded-md border p-2">
                <div className="text-sm font-medium">{m.ruleName}</div>
                <div className="font-mono text-xs text-muted-foreground">
                  {m.ruleId} ·{" "}
                  {fillLabel(labels.matchedAt, { location: m.location })}
                </div>
                <code className="mt-1 block truncate font-mono text-xs text-destructive">
                  {m.value}
                </code>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

/** Parses a raw HTTP request into method, URL, headers and body; undefined if malformed. */
export function parseRawRequest(raw: string) {
  const text = raw.replace(/\r\n/g, "\n")
  const [head, ...bodyParts] = text.split(/\n\n/)
  const lines = head.split("\n").filter((l) => l.trim())
  const m = /^([A-Z]+)\s+(\S+)(?:\s+HTTP\/[\d.]+)?$/.exec(
    lines[0]?.trim() ?? ""
  )
  if (!m) return undefined
  const headers: [string, string][] = []
  for (const line of lines.slice(1)) {
    const i = line.indexOf(":")
    if (i > 0) headers.push([line.slice(0, i).trim(), line.slice(i + 1).trim()])
  }
  return {
    method: m[1],
    url: m[2],
    headers,
    body: bodyParts.join("\n\n") || undefined,
  }
}

const SAMPLE = `GET /search?q=1'+UNION+SELECT+password+FROM+users-- HTTP/1.1
Host: shop.acme.example
User-Agent: Mozilla/5.0
Accept: text/html`

function TestRequest({
  onTest,
  locale,
  labels,
}: {
  onTest: (raw: string) => WafVerdict | Promise<WafVerdict>
  locale: string
  labels: WafRulesLabels
}) {
  const id = React.useId()
  const [raw, setRaw] = React.useState(SAMPLE)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState(false)
  const [result, setResult] = React.useState<{
    verdict: WafVerdict
    request: NonNullable<ReturnType<typeof parseRawRequest>>
  }>()
  return (
    <div className="flex flex-col gap-4">
      <form
        className="flex flex-col gap-2"
        onSubmit={async (e) => {
          e.preventDefault()
          const request = parseRawRequest(raw)
          setError(!request)
          if (!request) return
          setBusy(true)
          try {
            setResult({ verdict: await onTest(raw), request })
          } finally {
            setBusy(false)
          }
        }}
      >
        <p className="text-sm text-muted-foreground">
          {labels.testDescription}
        </p>
        <label htmlFor={`${id}-raw`} className="sr-only">
          {labels.testInput}
        </label>
        <Textarea
          id={`${id}-raw`}
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          rows={7}
          spellCheck={false}
          aria-invalid={error || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="font-mono text-xs"
        />
        {error && (
          <p
            id={`${id}-error`}
            role="alert"
            className="text-xs text-destructive"
          >
            {labels.testInvalid}
          </p>
        )}
        <Button type="submit" disabled={busy} className="self-start">
          {busy ? (
            <Loader2Icon className="animate-spin motion-reduce:animate-none" />
          ) : (
            <FlaskConicalIcon />
          )}
          {busy ? labels.testing : labels.testSubmit}
        </Button>
      </form>
      {result && (
        <div className="flex flex-col gap-3" aria-live="polite">
          <p className="text-sm">
            {fillLabel(labels.testResult, {
              verdict: labels.verdicts[result.verdict.verdict],
              status: result.verdict.status ?? "—",
              micros: result.verdict.durationMicros ?? "—",
            })}
          </p>
          <RequestInspector
            request={{
              ...result.request,
              verdict: result.verdict.verdict,
              matches: result.verdict.matches,
            }}
            locale={locale}
            labels={labels}
          />
        </div>
      )}
    </div>
  )
}

function ExclusionForm({
  rules,
  onAdd,
  labels,
  initialRule,
}: {
  rules: WafRule[]
  onAdd: (exclusion: Omit<WafExclusion, "id">) => void
  labels: WafRulesLabels
  initialRule?: string
}) {
  const id = React.useId()
  const [ruleId, setRuleId] = React.useState(initialRule ?? "")
  const [path, setPath] = React.useState("/")
  const [location, setLocation] = React.useState("")
  const [comment, setComment] = React.useState("")
  const [errors, setErrors] = React.useState<{
    rule?: string
    path?: string
    location?: string
  }>({})
  return (
    <form
      noValidate
      className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_1fr_auto] sm:items-start"
      onSubmit={(e) => {
        e.preventDefault()
        const next = {
          rule: ruleId ? undefined : labels.ruleError,
          path: path.startsWith("/") ? undefined : labels.pathError,
          location:
            !location.trim() || LOCATION.test(location.trim())
              ? undefined
              : labels.locationError,
        }
        setErrors(next)
        if (next.rule || next.path || next.location) return
        onAdd({
          ruleId,
          path,
          location: location.trim() || undefined,
          comment: comment.trim() || undefined,
        })
        setLocation("")
        setComment("")
      }}
    >
      {(
        [
          [
            "rule",
            <NativeSelect
              key="r"
              aria-label={labels.rule}
              value={ruleId}
              aria-invalid={!!errors.rule || undefined}
              onChange={(e) => setRuleId(e.target.value)}
              className="w-full"
            >
              <NativeSelectOption value="">{labels.rule}</NativeSelectOption>
              {rules.map((r) => (
                <NativeSelectOption key={r.id} value={r.id}>
                  {r.id}
                </NativeSelectOption>
              ))}
            </NativeSelect>,
          ],
          [
            "path",
            <Input
              key="p"
              value={path}
              aria-label={labels.path}
              aria-invalid={!!errors.path || undefined}
              className="font-mono"
              onChange={(e) => setPath(e.target.value)}
            />,
          ],
          [
            "location",
            <Input
              key="l"
              value={location}
              aria-label={labels.location}
              placeholder={labels.locationPlaceholder}
              aria-invalid={!!errors.location || undefined}
              className="font-mono"
              onChange={(e) => setLocation(e.target.value)}
            />,
          ],
        ] as const
      ).map(([key, control]) => (
        <div key={key} className="flex flex-col gap-1">
          {control}
          {errors[key] && (
            <p
              id={`${id}-${key}`}
              role="alert"
              className="text-xs text-destructive"
            >
              {errors[key]}
            </p>
          )}
        </div>
      ))}
      <Input
        value={comment}
        aria-label={labels.comment}
        placeholder={labels.comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <Button type="submit" variant="outline">
        <PlusIcon />
        {labels.add}
      </Button>
    </form>
  )
}

/**
 * WAF / AppSec configuration like the CrowdSec AppSec component and opngw's managed ruleset:
 * rule sets with a mode (off, detect, block) and per-rule hits, false-positive exclusions per
 * path and request part, virtual patching rules by CVE, a request inspector that highlights the
 * matched headers and body, and a test tool that sends a raw request to `onTest` and shows the
 * verdict. Everything is props and callbacks.
 */
export function WafRules({
  ruleSets,
  exclusions = [],
  patches = [],
  inspected,
  onModeChange,
  onAddExclusion,
  onRemoveExclusion,
  onTogglePatch,
  onTest,
  locale = "en-US",
  labels: custom,
  className,
}: {
  ruleSets: WafRuleSet[]
  exclusions?: WafExclusion[]
  patches?: VirtualPatch[]
  /** A request to show in the inspector, e.g. one picked from the security events. */
  inspected?: InspectedRequest
  onModeChange?: (ruleSetId: string, mode: WafMode) => void
  onAddExclusion?: (exclusion: Omit<WafExclusion, "id">) => void
  onRemoveExclusion?: (id: string) => void
  onTogglePatch?: (id: string, enabled: boolean) => void
  onTest?: (raw: string) => WafVerdict | Promise<WafVerdict>
  locale?: string
  labels?: Partial<WafRulesLabels>
  className?: string
}) {
  const labels = { ...WAF_RULES_LABELS, ...custom }
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const [tab, setTab] = React.useState("sets")
  const [excludeRule, setExcludeRule] = React.useState<string>()
  const rules = ruleSets.flatMap((s) => s.rules)
  const ruleName = (id: string) => rules.find((r) => r.id === id)?.name ?? id

  return (
    <UnderlineTabs
      data-slot="waf-rules"
      value={tab}
      onValueChange={(v) => setTab(String(v))}
      className={cn("@container/waf", className)}
    >
      <UnderlineTabsList>
        <UnderlineTabsTrigger value="sets">
          {labels.ruleSets}
        </UnderlineTabsTrigger>
        <UnderlineTabsTrigger value="patches">
          {labels.patches}
        </UnderlineTabsTrigger>
        <UnderlineTabsTrigger value="exclusions" count={exclusions.length}>
          {labels.exclusions}
        </UnderlineTabsTrigger>
        {inspected && (
          <UnderlineTabsTrigger value="inspector">
            {labels.inspector}
          </UnderlineTabsTrigger>
        )}
        {onTest && (
          <UnderlineTabsTrigger value="test">
            {labels.test}
          </UnderlineTabsTrigger>
        )}
      </UnderlineTabsList>

      <UnderlineTabsContent value="sets" className="flex flex-col gap-4">
        {ruleSets.map((set) => {
          const max = Math.max(1, ...set.rules.map((r) => r.hits))
          return (
            <Card key={set.id} className="gap-3">
              <CardHeader className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <CardTitle>{set.name}</CardTitle>
                  {set.description && (
                    <CardDescription>{set.description}</CardDescription>
                  )}
                </div>
                <ModeSwitch
                  value={set.mode}
                  label={fillLabel(labels.mode, { name: set.name })}
                  labels={labels.modes}
                  onChange={
                    onModeChange ? (m) => onModeChange(set.id, m) : undefined
                  }
                />
              </CardHeader>
              {set.rules.length > 0 && (
                <CardContent className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{labels.rule}</TableHead>
                        <TableHead className="hidden @xl/waf:table-cell">
                          {labels.severity}
                        </TableHead>
                        <TableHead className="w-28 @xl/waf:w-48">
                          {labels.hits}
                        </TableHead>
                        {onAddExclusion && (
                          <TableHead className="w-24">
                            <span className="sr-only">{labels.exclude}</span>
                          </TableHead>
                        )}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {set.rules.map((r) => (
                        <TableRow
                          key={r.id}
                          className={cn(
                            set.mode === "off" && "text-muted-foreground"
                          )}
                        >
                          <TableCell>
                            <div className="text-sm">{r.name}</div>
                            <div className="font-mono text-xs text-muted-foreground">
                              {r.id}
                            </div>
                            <div className="mt-1 @xl/waf:hidden">
                              <SeverityBadge
                                severity={r.severity}
                                labels={labels.severities}
                              />
                            </div>
                          </TableCell>
                          <TableCell className="hidden @xl/waf:table-cell">
                            <SeverityBadge
                              severity={r.severity}
                              labels={labels.severities}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span
                                aria-hidden
                                className="h-1.5 flex-1 rounded-full bg-muted"
                              >
                                <span
                                  className="block h-full rounded-full bg-[var(--chart-1)]"
                                  style={{ width: `${(r.hits / max) * 100}%` }}
                                />
                              </span>
                              <span className="w-12 text-right text-xs tabular-nums">
                                {number.format(r.hits)}
                              </span>
                            </div>
                          </TableCell>
                          {onAddExclusion && (
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="xs"
                                aria-label={fillLabel(labels.excludeRule, {
                                  rule: r.id,
                                })}
                                onClick={() => {
                                  setExcludeRule(r.id)
                                  setTab("exclusions")
                                }}
                              >
                                {labels.exclude}
                              </Button>
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              )}
            </Card>
          )
        })}
      </UnderlineTabsContent>

      <UnderlineTabsContent value="patches">
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="hidden @xl/waf:table-cell">
                  {labels.cve}
                </TableHead>
                <TableHead>{labels.name}</TableHead>
                <TableHead className="hidden @xl/waf:table-cell">
                  {labels.severity}
                </TableHead>
                <TableHead className="text-right">{labels.hits}</TableHead>
                <TableHead className="w-20 text-right">
                  {labels.enabled}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {patches.map((p) => (
                <TableRow
                  key={p.id}
                  className={cn(!p.enabled && "text-muted-foreground")}
                >
                  <TableCell className="hidden font-mono text-xs @xl/waf:table-cell">
                    {p.cve}
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    <div>{p.name}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 @xl/waf:hidden">
                      <span className="font-mono text-xs text-muted-foreground">
                        {p.cve}
                      </span>
                      <SeverityBadge
                        severity={p.severity}
                        labels={labels.severities}
                      />
                    </div>
                  </TableCell>
                  <TableCell className="hidden @xl/waf:table-cell">
                    <SeverityBadge
                      severity={p.severity}
                      labels={labels.severities}
                    />
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {number.format(p.hits)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Switch
                      checked={p.enabled}
                      disabled={!onTogglePatch}
                      aria-label={fillLabel(labels.enablePatch, { cve: p.cve })}
                      onCheckedChange={(on) => onTogglePatch?.(p.id, on)}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </UnderlineTabsContent>

      <UnderlineTabsContent value="exclusions" className="flex flex-col gap-3">
        {onAddExclusion && (
          <ExclusionForm
            key={excludeRule}
            rules={rules}
            initialRule={excludeRule}
            onAdd={onAddExclusion}
            labels={labels}
          />
        )}
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{labels.rule}</TableHead>
                <TableHead>{labels.path}</TableHead>
                <TableHead className="hidden @xl/waf:table-cell">
                  {labels.location}
                </TableHead>
                <TableHead className="hidden md:table-cell">
                  {labels.comment}
                </TableHead>
                {onRemoveExclusion && (
                  <TableHead className="w-10">
                    <span className="sr-only">{labels.remove}</span>
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {exclusions.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-16 text-center text-muted-foreground"
                  >
                    {labels.noExclusions}
                  </TableCell>
                </TableRow>
              )}
              {exclusions.map((x) => (
                <TableRow key={x.id}>
                  <TableCell>
                    <div className="font-mono text-xs">{x.ruleId}</div>
                    <div className="text-xs text-muted-foreground">
                      {ruleName(x.ruleId)}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {x.path}
                    {x.location && (
                      <Badge
                        variant="outline"
                        className="mt-1 flex w-fit font-mono @xl/waf:hidden"
                      >
                        {x.location}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="hidden @xl/waf:table-cell">
                    {x.location ? (
                      <Badge variant="outline" className="font-mono">
                        {x.location}
                      </Badge>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="hidden max-w-64 truncate text-sm md:table-cell">
                    {x.comment ?? ""}
                  </TableCell>
                  {onRemoveExclusion && (
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={fillLabel(labels.remove, {
                          rule: x.ruleId,
                          path: x.path,
                        })}
                        onClick={() => onRemoveExclusion(x.id)}
                      >
                        <Trash2Icon />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </UnderlineTabsContent>

      {inspected && (
        <UnderlineTabsContent value="inspector">
          <RequestInspector
            request={inspected}
            locale={locale}
            labels={labels}
          />
        </UnderlineTabsContent>
      )}
      {onTest && (
        <UnderlineTabsContent value="test">
          <TestRequest onTest={onTest} locale={locale} labels={labels} />
        </UnderlineTabsContent>
      )}
    </UnderlineTabs>
  )
}
