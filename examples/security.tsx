// Example data of the security items: one gateway fleet with two weeks of alerts, ~300 active
// decisions, 40 scenarios, 6 bouncers and 3 subscribed blocklists. Every address comes from the
// documentation ranges only (RFC 5737: 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24; RFC 3849:
// 2001:db8::/32) and every AS number from RFC 5398 (64496–64511). Deterministic: a seeded generator
// and a fixed "now", so server and client render the same and screenshots are stable.
import type { AttackFlow, TopAttacker } from "@/components/opngw/attack-map"
import type { RemediationComponent } from "@/components/opngw/bouncer-list"
import type {
  AllowList,
  CustomList,
  SubscribedBlocklist,
} from "@/components/opngw/blocklist-manager"
import type {
  BotProtectionSettings,
  BotUserAgent,
} from "@/components/opngw/bot-protection"
import type { HubCatalogItem } from "@/components/opngw/hub-collections"
import type { IpReputationData } from "@/components/opngw/ip-reputation"
import type {
  RateLimitRule,
  RateLimitStat,
} from "@/components/opngw/rate-limit-rules"
import type { HubItem } from "@/components/opngw/scenario-list"
import type { AlertEvent, AlertLogLine } from "@/components/opngw/alert-detail"
import {
  rangeOf,
  type SecurityAlert,
  type SecurityDecision,
  type SecuritySeverity,
} from "@/components/opngw/security-format"
import type { SecurityOverviewMetrics } from "@/components/opngw/security-overview"
import type {
  NotificationEventType,
  NotificationRule,
} from "@/components/opngw/security-notifications"
import type {
  InspectedRequest,
  VirtualPatch,
  WafExclusion,
  WafRuleSet,
  WafVerdict,
} from "@/components/opngw/waf-rules"

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** The fixed "now" of the examples: Saturday, 5 December 2026, 10:00 UTC. */
export const NOW = Date.UTC(2026, 11, 5, 10)

let clockStart: number | undefined
/** A clock that starts at `NOW` and runs in real time, for countdowns and "last seen". */
export function securityClock() {
  clockStart ??= Date.now()
  return NOW + (Date.now() - clockStart)
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rnd = mulberry32(5398)
const pick = <T,>(list: readonly T[]) => list[Math.floor(rnd() * list.length)]
const between = (lo: number, hi: number) =>
  lo + Math.floor(rnd() * (hi - lo + 1))

/** Picks by weight. */
function weighted<T>(list: readonly T[], weight: (item: T) => number) {
  const total = list.reduce((s, x) => s + weight(x), 0)
  let r = rnd() * total
  for (const x of list) {
    r -= weight(x)
    if (r <= 0) return x
  }
  return list[list.length - 1]
}

/* -------------------------------------------------------------------------------------------------
 * Networks and sources
 * -----------------------------------------------------------------------------------------------*/

/** The 16 documentation AS numbers with a made-up network name and country. */
export const NETWORKS = [
  { asNumber: 64496, asName: "Example Transit", country: "US" },
  { asNumber: 64497, asName: "Docnet Hosting", country: "NL" },
  { asNumber: 64498, asName: "Sample Cloud", country: "DE" },
  { asNumber: 64499, asName: "Testbed Telecom", country: "CN" },
  { asNumber: 64500, asName: "Placeholder VPS", country: "RU" },
  { asNumber: 64501, asName: "Illustrative ISP", country: "BR" },
  { asNumber: 64502, asName: "Specimen Datacenter", country: "SG" },
  { asNumber: 64503, asName: "Mock Mobile", country: "IN" },
  { asNumber: 64504, asName: "Demo Broadband", country: "VN" },
  { asNumber: 64505, asName: "Fictional Fiber", country: "FR" },
  { asNumber: 64506, asName: "Dummy Hosting", country: "UA" },
  { asNumber: 64507, asName: "Exemplar Networks", country: "KR" },
  { asNumber: 64508, asName: "Pseudo Proxy", country: "RO" },
  { asNumber: 64509, asName: "Template Telecom", country: "ID" },
  { asNumber: 64510, asName: "Prototype Hosting", country: "IR" },
  { asNumber: 64511, asName: "Reserved Relay", country: "GB" },
] as const

const NETWORK_WEIGHT = [9, 7, 4, 8, 7, 3, 4, 3, 3, 2, 3, 2, 3, 2, 2, 2]

/** An attacking source. */
export interface MockSource {
  ip: string
  country: string
  asNumber: number
  asName: string
}

function sourceAt(i: number): MockSource {
  const n = weighted(NETWORKS, (x) => NETWORK_WEIGHT[NETWORKS.indexOf(x)])
  const pool = i % 10
  let ip: string
  if (pool < 3) ip = `192.0.2.${((i * 37) % 254) + 1}`
  else if (pool < 6) ip = `198.51.100.${((i * 53) % 254) + 1}`
  else if (pool < 9) ip = `203.0.113.${((i * 71) % 254) + 1}`
  else
    ip = `2001:db8:${((i * 13) % 4096).toString(16)}::${((i * 29) % 65535).toString(16)}`
  return { ip, country: n.country, asNumber: n.asNumber, asName: n.asName }
}

/** 140 distinct sources. */
export const SOURCES: MockSource[] = (() => {
  const seen = new Set<string>()
  const out: MockSource[] = []
  for (let i = 0; out.length < 140; i++) {
    const s = sourceAt(i)
    if (seen.has(s.ip)) continue
    seen.add(s.ip)
    out.push(s)
  }
  return out
})()

/* -------------------------------------------------------------------------------------------------
 * Scenarios
 * -----------------------------------------------------------------------------------------------*/

/** A scenario of the examples. */
export interface MockScenario {
  name: string
  severity: SecuritySeverity
  weight: number
  description: string
}

const S = (
  name: string,
  severity: SecuritySeverity,
  weight: number,
  description: string
): MockScenario => ({ name, severity, weight, description })

/** The 40 installed scenarios. */
export const SCENARIOS: MockScenario[] = [
  S("crowdsecurity/http-probing", "medium", 30, "Many 404s on distinct paths"),
  S(
    "crowdsecurity/http-crawl-non_statics",
    "low",
    22,
    "Aggressive crawl of non-static pages"
  ),
  S(
    "crowdsecurity/http-bad-user-agent",
    "medium",
    20,
    "Known scanner user agents"
  ),
  S("crowdsecurity/ssh-bf", "high", 18, "SSH brute force"),
  S("crowdsecurity/ssh-slow-bf", "high", 6, "Slow SSH brute force"),
  S(
    "crowdsecurity/http-sensitive-files",
    "high",
    12,
    "Access to .env, .git and backups"
  ),
  S(
    "crowdsecurity/http-path-traversal-probing",
    "high",
    8,
    "Path traversal attempts"
  ),
  S("crowdsecurity/http-sqli-probing", "high", 7, "SQL injection probing"),
  S(
    "crowdsecurity/http-xss-probing",
    "medium",
    6,
    "Cross-site scripting probing"
  ),
  S(
    "crowdsecurity/http-backdoors-attempts",
    "critical",
    4,
    "Known web shell paths"
  ),
  S(
    "crowdsecurity/http-admin-interface-probing",
    "medium",
    9,
    "Admin panel probing"
  ),
  S("crowdsecurity/http-wordpress-scan", "low", 10, "WordPress scanning"),
  S(
    "crowdsecurity/http-wordpress_user-enum",
    "medium",
    4,
    "WordPress user enumeration"
  ),
  S("crowdsecurity/http-wordpress_wpconfig", "high", 3, "wp-config.php access"),
  S("crowdsecurity/http-generic-bf", "high", 7, "Login brute force"),
  S("crowdsecurity/http-open-proxy", "medium", 3, "Open proxy probing"),
  S(
    "crowdsecurity/http-dos-switching-ua",
    "high",
    2,
    "DoS with rotating user agents"
  ),
  S(
    "crowdsecurity/nginx-req-limit-exceeded",
    "low",
    6,
    "nginx limit_req exceeded"
  ),
  S(
    "crowdsecurity/http-cve-2021-41773",
    "critical",
    3,
    "Apache path traversal (CVE-2021-41773)"
  ),
  S(
    "crowdsecurity/apache_log4j2_cve-2021-44228",
    "critical",
    4,
    "Log4Shell (CVE-2021-44228)"
  ),
  S("crowdsecurity/CVE-2022-26134", "critical", 2, "Confluence OGNL injection"),
  S(
    "crowdsecurity/CVE-2023-22515",
    "critical",
    2,
    "Confluence broken access control"
  ),
  S(
    "crowdsecurity/f5-big-ip-cve-2020-5902",
    "critical",
    1,
    "F5 BIG-IP TMUI RCE"
  ),
  S(
    "crowdsecurity/fortinet-cve-2018-13379",
    "critical",
    2,
    "FortiOS path traversal"
  ),
  S(
    "crowdsecurity/grafana-cve-2021-43798",
    "high",
    1,
    "Grafana path traversal"
  ),
  S(
    "crowdsecurity/pulse-secure-sslvpn-cve-2019-11510",
    "critical",
    1,
    "Pulse Secure file read"
  ),
  S(
    "crowdsecurity/vmware-vcenter-vmsa-2021-0027",
    "critical",
    1,
    "vCenter file upload"
  ),
  S("crowdsecurity/thinkphp-cve-2018-20062", "high", 2, "ThinkPHP RCE"),
  S("crowdsecurity/spring4shell_cve-2022-22965", "critical", 1, "Spring4Shell"),
  S("crowdsecurity/jira_cve-2021-26086", "medium", 1, "Jira file read"),
  S("crowdsecurity/netgear_rce", "high", 1, "Netgear router RCE"),
  S("crowdsecurity/smb-bf", "high", 2, "SMB brute force"),
  S("crowdsecurity/mysql-bf", "high", 2, "MySQL brute force"),
  S("crowdsecurity/postfix-spam", "low", 3, "Postfix spam relay attempts"),
  S("crowdsecurity/dovecot-spam", "low", 2, "IMAP authentication failures"),
  S("opngw/waf-sqli", "high", 5, "SQL injection blocked by the WAF"),
  S("opngw/waf-xss", "medium", 4, "XSS blocked by the WAF"),
  S("opngw/bot-score-low", "low", 5, "Automated client below the bot score"),
  S("opngw/rate-limit-exceeded", "medium", 6, "Rate limit exceeded repeatedly"),
  S("opngw/appsec-vpatch", "critical", 3, "Virtual patch matched"),
]

const MACHINES = ["gw-fra-1", "gw-fra-2", "gw-ams-1", "log-processor"]

/* -------------------------------------------------------------------------------------------------
 * Alerts (2 weeks)
 * -----------------------------------------------------------------------------------------------*/

/** Two weeks of alerts, newest first. */
export const ALERTS: SecurityAlert[] = (() => {
  const out: SecurityAlert[] = []
  for (let d = 13; d >= 0; d--) {
    const weekend = new Date(NOW - d * DAY).getUTCDay() % 6 === 0
    const count = between(24, 38) + (weekend ? 8 : 0) + (d === 3 ? 25 : 0)
    for (let i = 0; i < count; i++) {
      const at = NOW - d * DAY - Math.floor(rnd() * DAY)
      if (at > NOW) continue
      const scenario = weighted(SCENARIOS, (s) => s.weight)
      const src = pick(SOURCES)
      const age = NOW - at
      const status =
        age < 2 * HOUR && rnd() < 0.5
          ? "open"
          : rnd() < 0.08
            ? "dismissed"
            : rnd() < 0.05
              ? "allowlisted"
              : "remediated"
      out.push({
        id: `alert-${out.length + 1}`,
        scenario: scenario.name,
        severity: scenario.severity,
        source: {
          ip: src.ip,
          range: rangeOf(src.ip),
          country: src.country,
          asNumber: src.asNumber,
          asName: src.asName,
        },
        events: between(5, 120),
        machine: pick(MACHINES),
        createdAt: at,
        status,
        message: `${src.ip} performed '${scenario.name}' (${scenario.description.toLowerCase()})`,
      })
    }
  }
  return out.sort((a, b) => b.createdAt - a.createdAt)
})()

/** The alert the examples open first: the newest open one. */
export const FIRST_ALERT = ALERTS.find((a) => a.status === "open") ?? ALERTS[0]

/* -------------------------------------------------------------------------------------------------
 * Decisions (~300 active)
 * -----------------------------------------------------------------------------------------------*/

/** The names of the subscribed lists. */
export const LIST_NAMES = [
  "community-blocklist",
  "tor-exit-nodes",
  "known-scanners",
]

/** About 300 active decisions. */
export const DECISIONS: SecurityDecision[] = (() => {
  const out: SecurityDecision[] = []
  const push = (d: Omit<SecurityDecision, "id">) =>
    out.push({ id: `dec-${out.length + 1}`, ...d })
  // Local decisions of recent alerts.
  for (const a of ALERTS) {
    if (a.status !== "remediated" && a.status !== "open") continue
    const duration = pick([4 * HOUR, 4 * HOUR, 24 * HOUR, 48 * HOUR])
    if (a.createdAt + duration <= NOW || out.length >= 150) continue
    push({
      type: a.scenario.includes("bot")
        ? "captcha"
        : a.scenario.includes("rate")
          ? "throttle"
          : "ban",
      scope: "ip",
      value: a.source.ip!,
      origin: "local",
      scenario: a.scenario,
      createdAt: a.createdAt,
      expiresAt: a.createdAt + duration,
      alertId: a.id,
    })
  }
  // Community (CAPI) and list decisions.
  const seen = new Set<string>()
  for (let i = 0; out.length < 290; i++) {
    const src = SOURCES[(i * 7 + Math.floor(i / 20)) % SOURCES.length]
    const origin = i % 3 === 0 ? "list" : "capi"
    const createdAt = NOW - between(1, 6 * 24) * HOUR
    const range = i % 11 === 0
    const value = range ? rangeOf(src.ip) : src.ip
    const key = `${value} ${origin} ${i % 2}`
    if (seen.has(key)) {
      if (i > 5_000) break
      continue
    }
    seen.add(key)
    push({
      type: i % 17 === 0 ? "captcha" : "ban",
      scope: range ? "range" : "ip",
      value: range ? rangeOf(src.ip) : src.ip,
      origin,
      list: origin === "list" ? LIST_NAMES[1 + (i % 2)] : undefined,
      scenario:
        origin === "capi"
          ? weighted(SCENARIOS, (s) => s.weight).name
          : `lists:${LIST_NAMES[1 + (i % 2)]}`,
      createdAt,
      expiresAt: createdAt + 7 * DAY,
    })
  }
  // Manual decisions on a country and an AS.
  push({
    type: "captcha",
    scope: "country",
    value: "KP",
    origin: "manual",
    scenario: "No customers there; challenge only",
    createdAt: NOW - 20 * DAY,
    expiresAt: NOW + 345 * DAY,
    author: "ada@acme.example",
  })
  push({
    type: "ban",
    scope: "as",
    value: "AS64510",
    origin: "manual",
    scenario: "Bulletproof hosting",
    createdAt: NOW - 2 * DAY,
    expiresAt: NOW + 28 * DAY,
    author: "ada@acme.example",
  })
  push({
    type: "throttle",
    scope: "range",
    value: "198.51.100.0/24",
    origin: "manual",
    scenario: "Partner batch import, throttled",
    createdAt: NOW - 3 * HOUR,
    expiresAt: NOW + 2 * MINUTE + 30_000,
    author: "grace@acme.example",
  })
  return out.sort((a, b) => b.createdAt - a.createdAt)
})()

/* -------------------------------------------------------------------------------------------------
 * Alert detail
 * -----------------------------------------------------------------------------------------------*/

const PROBE_PATHS = [
  "/.env",
  "/.git/config",
  "/wp-login.php",
  "/admin/",
  "/phpmyadmin/",
  "/backup.zip",
  "/config.php.bak",
  "/server-status",
  "/vendor/phpunit/phpunit/src/Util/PHP/eval-stdin.php",
  "/cgi-bin/.%2e/.%2e/bin/sh",
  "/actuator/env",
  "/.aws/credentials",
]

/** The events, log lines and raw payload of an alert. */
export function alertDetail(alert: SecurityAlert) {
  const r = mulberry32(Number(alert.id.replace(/\D/g, "")) || 1)
  const n = Math.min(alert.events, 24)
  const events: AlertEvent[] = []
  const lines: AlertLogLine[] = []
  for (let i = 0; i < n; i++) {
    const at = alert.createdAt - (n - i) * Math.floor(500 + r() * 4_000)
    const path = PROBE_PATHS[Math.floor(r() * PROBE_PATHS.length)]
    const status = r() < 0.85 ? 404 : 403
    const ua = r() < 0.5 ? "Mozilla/5.0 zgrab/0.x" : "python-requests/2.31.0"
    events.push({
      at,
      meta: {
        http_verb: "GET",
        http_path: path,
        http_status: String(status),
        http_user_agent: ua,
        target_fqdn: "shop.acme.example",
        source_ip: alert.source.ip ?? "",
      },
    })
    lines.push({
      at,
      tone: status === 403 ? "danger" : "warning",
      line: `${alert.source.ip} - - [${new Date(at).toISOString()}] "GET ${path} HTTP/1.1" ${status} 153 "-" "${ua}"`,
    })
  }
  const payload = {
    id: Number(alert.id.replace(/\D/g, "")),
    scenario: alert.scenario,
    scenario_version: "0.3",
    scenario_hash: "4d2f…a91c",
    message: alert.message,
    events_count: alert.events,
    start_at: new Date(events[0]?.at ?? alert.createdAt).toISOString(),
    stop_at: new Date(alert.createdAt).toISOString(),
    capacity: 10,
    leakspeed: "10s",
    simulated: false,
    machine_id: alert.machine,
    source: {
      scope: "Ip",
      value: alert.source.ip,
      ip: alert.source.ip,
      range: alert.source.range,
      as_number: String(alert.source.asNumber ?? ""),
      as_name: alert.source.asName,
      cn: alert.source.country,
    },
    labels: { remediation: true, service: "http", type: "scan" },
  }
  return { events, lines, payload }
}

/* -------------------------------------------------------------------------------------------------
 * Overview
 * -----------------------------------------------------------------------------------------------*/

const shortName = (s: string) => s.split("/").pop() ?? s

/** KPIs, a 14-day timeline stacked by the top scenarios and the threat level. */
export function securityOverview(alerts = ALERTS, decisions = DECISIONS) {
  const byScenario = new Map<string, number>()
  for (const a of alerts)
    byScenario.set(a.scenario, (byScenario.get(a.scenario) ?? 0) + 1)
  const top = [...byScenario].sort((a, b) => b[1] - a[1])
  const topKeys = top.slice(0, 5).map(([name]) => name)
  const days = Array.from({ length: 14 }, (_, i) => {
    const start = Math.floor(NOW / DAY) * DAY - (13 - i) * DAY
    const row: Record<string, number> = { at: start }
    for (const k of [...topKeys, "other"]) row[k] = 0
    return row
  })
  for (const a of alerts) {
    const i =
      13 -
      Math.floor(
        (Math.floor(NOW / DAY) * DAY - Math.floor(a.createdAt / DAY) * DAY) /
          DAY
      )
    if (i < 0 || i > 13) continue
    const key = topKeys.includes(a.scenario) ? a.scenario : "other"
    days[i][key]++
  }
  const total = (d: Record<string, number>) =>
    Object.entries(d).reduce((s, [k, v]) => (k === "at" ? s : s + v), 0)
  const blockedPerDay = days.map((d, i) => total(d) * 37 + ((i * 7919) % 400))
  const countries = new Map<string, number>()
  const networks = new Map<number, { name: string; count: number }>()
  for (const a of alerts) {
    if (a.source.country)
      countries.set(
        a.source.country,
        (countries.get(a.source.country) ?? 0) + 1
      )
    if (a.source.asNumber) {
      const n = networks.get(a.source.asNumber) ?? {
        name: a.source.asName ?? "",
        count: 0,
      }
      n.count++
      networks.set(a.source.asNumber, n)
    }
  }
  const topCountry = [...countries].sort((a, b) => b[1] - a[1])[0]
  const topAs = [...networks].sort((a, b) => b[1].count - a[1].count)[0]
  const week = alerts.filter((a) => a.createdAt > NOW - 7 * DAY).length
  const previousWeek = alerts.length - week
  const metrics: SecurityOverviewMetrics = {
    alerts: week,
    alertsPrevious: previousWeek,
    alertPoints: days.slice(7).map(total),
    decisions: decisions.filter((d) => d.expiresAt > NOW).length,
    decisionsPrevious: 262,
    bans: decisions.filter((d) => d.type === "ban" && d.expiresAt > NOW).length,
    blocked: Math.round(blockedPerDay.slice(7).reduce((s, v) => s + v, 0)),
    blockedPrevious: Math.round(
      blockedPerDay.slice(0, 7).reduce((s, v) => s + v, 0)
    ),
    blockedPoints: blockedPerDay.slice(7),
    topScenario: { name: top[0][0], count: top[0][1] },
    countries: countries.size,
    networks: networks.size,
    topCountry: topCountry?.[0],
    topAs: topAs ? { number: topAs[0], name: topAs[1].name } : undefined,
  }
  const series = [
    ...topKeys.map((k) => ({ key: k, label: shortName(k) })),
    { key: "other", label: "Other", color: "var(--muted-foreground)" },
  ]
  // Threat: open critical/high alerts of the last 24 hours, weighted.
  const recent = alerts.filter((a) => a.createdAt > NOW - DAY)
  const threat = Math.min(
    100,
    Math.round(
      recent.reduce(
        (s, a) =>
          s +
          { critical: 6, high: 3, medium: 1.5, low: 0.5, info: 0 }[a.severity],
        0
      ) / 1.6
    )
  )
  return { metrics, timeline: days, series, threat, countries }
}

/* -------------------------------------------------------------------------------------------------
 * IP reputation
 * -----------------------------------------------------------------------------------------------*/

/** The CTI summary of an address of the examples. */
export function ipReputation(ip: string): IpReputationData {
  const src =
    SOURCES.find((s) => s.ip === ip) ??
    ({
      ip,
      country: "NL",
      asNumber: 64497,
      asName: "Docnet Hosting",
    } as MockSource)
  const seed = [...ip].reduce((s, c) => s * 31 + c.charCodeAt(0), 7)
  const r = mulberry32(seed)
  const hits = ALERTS.filter((a) => a.source.ip === ip)
  const malicious = hits.length > 1 || r() < 0.6
  const history = Array.from({ length: 30 }, (_, i) =>
    Math.max(
      0,
      Math.round((malicious ? 8 : 2) * (0.4 + r()) + (i > 20 ? 6 * r() : 0))
    )
  )
  return {
    ip,
    reputation: malicious ? "malicious" : hits.length ? "suspicious" : "known",
    confidence: malicious ? 0.92 : 0.64,
    range: rangeOf(ip),
    country: src.country,
    asNumber: src.asNumber,
    asName: src.asName,
    reverseDns: ip.includes(":")
      ? `host-${ip.split(":").pop()}.v6.example.net`
      : `${ip.split(".").reverse().join("-")}.static.example.net`,
    firstSeen: NOW - (40 + Math.floor(r() * 200)) * DAY,
    lastSeen: hits[0]?.createdAt ?? NOW - 3 * HOUR,
    behaviors: [
      {
        id: "http:scan",
        label: "HTTP scan",
        description: "Probes many paths in a short time",
      },
      {
        id: "http:exploit",
        label: "HTTP exploit",
        description: "Sends payloads of known CVEs",
      },
      ...(r() < 0.5
        ? [
            {
              id: "ssh:bruteforce",
              label: "SSH brute force",
              description: "Tries many SSH logins",
            },
          ]
        : []),
    ],
    mitre: [
      { id: "T1595", name: "Active Scanning" },
      { id: "T1190", name: "Exploit Public-Facing Application" },
      { id: "T1110", name: "Brute Force" },
    ],
    classifications: malicious
      ? ["scanner", "cloud", ...(r() < 0.4 ? (["proxy"] as const) : [])]
      : ["cloud"],
    targetCountries: [
      { country: "DE", share: 0.34 },
      { country: "US", share: 0.22 },
      { country: "FR", share: 0.14 },
      { country: "NL", share: 0.11 },
      { country: "GB", share: 0.08 },
    ],
    history,
    historyStart: NOW - 29 * DAY,
    blocklists: malicious
      ? [
          { name: "community-blocklist", source: "Community" },
          { name: "known-scanners", source: "Third party" },
        ]
      : [],
    scores: {
      aggressiveness: malicious ? 4 : 1,
      threat: malicious ? 4 : 2,
      trust: malicious ? 5 : 2,
      anomaly: 1,
    },
    reports: hits.length + Math.round(r() * 400),
  }
}

/* -------------------------------------------------------------------------------------------------
 * Hub
 * -----------------------------------------------------------------------------------------------*/

const PARSERS = [
  "crowdsecurity/syslog-logs",
  "crowdsecurity/nginx-logs",
  "crowdsecurity/sshd-logs",
  "crowdsecurity/http-logs",
  "crowdsecurity/geoip-enrich",
  "crowdsecurity/dateparse-enrich",
  "crowdsecurity/whitelists",
  "opngw/gateway-logs",
  "opngw/waf-events",
  "acme/internal-app-logs",
]
const COLLECTIONS = [
  "crowdsecurity/linux",
  "crowdsecurity/nginx",
  "crowdsecurity/sshd",
  "crowdsecurity/base-http-scenarios",
  "crowdsecurity/http-cve",
  "crowdsecurity/wordpress",
  "crowdsecurity/appsec-virtual-patching",
  "opngw/gateway",
]
const POSTOVERFLOWS = [
  "crowdsecurity/rdns",
  "crowdsecurity/cdn-whitelist",
  "crowdsecurity/seo-bots-whitelist",
]

/** Installed hub items (scenarios, parsers, collections, postoverflows). */
export const HUB_ITEMS: HubItem[] = [
  ...SCENARIOS.map((s, i): HubItem => ({
    name: s.name,
    kind: "scenario",
    version: `0.${(i % 7) + 1}`,
    latestVersion: i % 6 === 0 ? `0.${(i % 7) + 2}` : undefined,
    enabled: i % 13 !== 5,
    tainted: i === 11,
    local: s.name.startsWith("opngw/") && i === 38,
    description: s.description,
  })),
  ...PARSERS.map((name, i): HubItem => ({
    name,
    kind: "parser",
    version: `1.${i % 4}`,
    latestVersion: i === 1 ? "1.2" : undefined,
    enabled: true,
    local: name.startsWith("acme/"),
    description: `Parses ${name.split("/")[1].replace(/-/g, " ")}`,
  })),
  ...COLLECTIONS.map((name, i): HubItem => ({
    name,
    kind: "collection",
    version: `0.${i + 2}`,
    latestVersion: i === 4 ? `0.${i + 3}` : undefined,
    enabled: true,
    tainted: i === 3,
    description: `Bundle: ${name.split("/")[1].replace(/-/g, " ")}`,
  })),
  ...POSTOVERFLOWS.map((name, i): HubItem => ({
    name,
    kind: "postoverflow",
    version: "0.2",
    enabled: i !== 2,
    description: `Post-overflow: ${name.split("/")[1].replace(/-/g, " ")}`,
  })),
]

const CATALOG_EXTRA: [string, HubCatalogItem["kind"], string][] = [
  ["crowdsecurity/apache2", "collection", "Apache 2 parsers and scenarios"],
  ["crowdsecurity/traefik", "collection", "Traefik access logs"],
  ["crowdsecurity/haproxy", "collection", "HAProxy logs"],
  [
    "crowdsecurity/postgresql",
    "collection",
    "PostgreSQL authentication failures",
  ],
  ["crowdsecurity/mariadb", "collection", "MariaDB authentication failures"],
  ["crowdsecurity/nextcloud", "collection", "Nextcloud brute force"],
  ["crowdsecurity/gitea", "collection", "Gitea brute force"],
  ["crowdsecurity/vaultwarden", "collection", "Vaultwarden brute force"],
  ["crowdsecurity/k8s-audit", "collection", "Kubernetes audit events"],
  ["crowdsecurity/iptables", "collection", "Port scans from iptables logs"],
  ["crowdsecurity/caddy-logs", "parser", "Caddy JSON access logs"],
  ["crowdsecurity/cloudflare-logs", "parser", "Cloudflare Logpush"],
  [
    "crowdsecurity/http-cve-2024-3400",
    "scenario",
    "PAN-OS GlobalProtect command injection",
  ],
  [
    "crowdsecurity/http-cve-2023-46805",
    "scenario",
    "Ivanti Connect Secure auth bypass",
  ],
  [
    "crowdsecurity/http-wp-xmlrpc-bf",
    "scenario",
    "WordPress XML-RPC brute force",
  ],
  [
    "crowdsecurity/iptables-scan-multi_ports",
    "scenario",
    "Port scan on many ports",
  ],
  [
    "crowdsecurity/http-bf-wordpress_bf",
    "scenario",
    "WordPress login brute force",
  ],
  [
    "crowdsecurity/ip-whitelist-private",
    "postoverflow",
    "Ignore private ranges",
  ],
]

/** The hub catalogue: installed items plus more to install. */
export const HUB_CATALOG: HubCatalogItem[] = [
  ...HUB_ITEMS.map((i) => ({
    name: i.name,
    kind: i.kind,
    version: i.latestVersion ?? i.version,
    description: i.description ?? "",
    author: i.name.split("/")[0],
    downloads: 1000 + ((i.name.length * 7919) % 90_000),
    installed: true,
  })),
  ...CATALOG_EXTRA.map(([name, kind, description], i) => ({
    name,
    kind,
    version: `0.${(i % 5) + 1}`,
    description,
    author: name.split("/")[0],
    downloads: 500 + ((name.length * 6151) % 60_000),
    installed: false,
  })),
]

/* -------------------------------------------------------------------------------------------------
 * Bouncers and machines
 * -----------------------------------------------------------------------------------------------*/

/** 6 bouncers and 3 machines. */
export const COMPONENTS: RemediationComponent[] = [
  {
    id: "b1",
    kind: "bouncer",
    name: "gateway-fra-1",
    type: "opngw",
    version: "0.2.0",
    ip: "192.0.2.10",
    lastSeen: NOW - 8_000,
  },
  {
    id: "b2",
    kind: "bouncer",
    name: "gateway-ams-1",
    type: "opngw",
    version: "0.2.0",
    ip: "192.0.2.11",
    lastSeen: NOW - 21_000,
  },
  {
    id: "b3",
    kind: "bouncer",
    name: "edge-nginx",
    type: "nginx",
    version: "1.0.8",
    ip: "198.51.100.20",
    lastSeen: NOW - 45_000,
  },
  {
    id: "b4",
    kind: "bouncer",
    name: "fw-nftables",
    type: "firewall",
    version: "0.0.31",
    ip: "198.51.100.21",
    lastSeen: NOW - 14 * MINUTE,
  },
  {
    id: "b5",
    kind: "bouncer",
    name: "cdn-worker",
    type: "cloudflare",
    version: "0.1.4",
    ip: "2001:db8:100::5",
    lastSeen: NOW - 30_000,
  },
  {
    id: "b6",
    kind: "bouncer",
    name: "legacy-proxy",
    type: "nginx",
    version: "1.0.2",
    ip: "203.0.113.40",
    lastSeen: NOW - 3 * DAY,
    revoked: false,
  },
  {
    id: "m1",
    kind: "machine",
    name: "gw-fra-1",
    type: "agent",
    version: "1.6.4",
    ip: "192.0.2.10",
    lastSeen: NOW - 12_000,
  },
  {
    id: "m2",
    kind: "machine",
    name: "gw-ams-1",
    type: "agent",
    version: "1.6.4",
    ip: "192.0.2.11",
    lastSeen: NOW - 25_000,
  },
  {
    id: "m3",
    kind: "machine",
    name: "log-processor",
    type: "agent",
    version: "1.6.2",
    ip: "198.51.100.30",
    lastSeen: NOW - 40 * MINUTE,
  },
]

/* -------------------------------------------------------------------------------------------------
 * Blocklists
 * -----------------------------------------------------------------------------------------------*/

/** 3 subscribed blocklists. */
export const BLOCKLISTS: SubscribedBlocklist[] = [
  {
    id: "bl1",
    name: "community-blocklist",
    label: "Community blocklist",
    source: "community",
    size: 24_318,
    updatedAt: NOW - 42 * MINUTE,
    remediation: "ban",
    scope: "ip",
    enabled: true,
  },
  {
    id: "bl2",
    name: "tor-exit-nodes",
    label: "Tor exit nodes",
    source: "third-party",
    size: 1_204,
    updatedAt: NOW - 3 * HOUR,
    remediation: "captcha",
    scope: "ip",
    enabled: true,
  },
  {
    id: "bl3",
    name: "known-scanners",
    label: "Known scanners",
    source: "third-party",
    size: 8_712,
    updatedAt: NOW - 26 * HOUR,
    remediation: "ban",
    scope: "range",
    enabled: false,
  },
]

/** Custom lists. */
export const CUSTOM_LISTS: CustomList[] = [
  {
    id: "cl1",
    name: "manual-bans",
    remediation: "ban",
    entries: [
      {
        value: "203.0.113.66",
        comment: "Card testing",
        addedAt: NOW - 2 * DAY,
      },
      {
        value: "203.0.113.0/27",
        comment: "Same operator",
        addedAt: NOW - 2 * DAY,
      },
      { value: "2001:db8:bad::/48", addedAt: NOW - 9 * DAY },
    ],
  },
  {
    id: "cl2",
    name: "scrapers",
    remediation: "captcha",
    entries: [
      {
        value: "198.51.100.77",
        comment: "Price scraper",
        addedAt: NOW - 5 * HOUR,
      },
    ],
  },
]

/** Allowlists with expiring entries. */
export const ALLOWLISTS: AllowList[] = [
  {
    id: "al1",
    name: "office-and-monitoring",
    entries: [
      { value: "192.0.2.0/28", comment: "Office", addedAt: NOW - 90 * DAY },
      {
        value: "198.51.100.5",
        comment: "Uptime checks",
        addedAt: NOW - 30 * DAY,
      },
      {
        value: "203.0.113.200",
        comment: "Pentest (until Friday)",
        addedAt: NOW - DAY,
        expiresAt: NOW + 6 * DAY,
      },
    ],
  },
]

/* -------------------------------------------------------------------------------------------------
 * WAF
 * -----------------------------------------------------------------------------------------------*/

/** The managed rule sets. */
export const WAF_RULE_SETS: WafRuleSet[] = [
  {
    id: "managed",
    name: "opngw managed",
    description:
      "SQL injection, XSS, command injection, path traversal, SSRF and protocol violations",
    mode: "block",
    rules: [
      {
        id: "sqli.union",
        name: "UNION-based SQL injection",
        category: "sqli",
        severity: "critical",
        hits: 412,
      },
      {
        id: "sqli.tautology",
        name: "Tautology after a context break",
        category: "sqli",
        severity: "high",
        hits: 288,
      },
      {
        id: "sqli.time",
        name: "Time-based SQL injection",
        category: "sqli",
        severity: "high",
        hits: 64,
      },
      {
        id: "xss.script",
        name: "Script tag or handler",
        category: "xss",
        severity: "high",
        hits: 205,
      },
      {
        id: "xss.uri",
        name: "javascript: URI",
        category: "xss",
        severity: "medium",
        hits: 31,
      },
      {
        id: "cmdi.shell",
        name: "Shell metacharacters with a command",
        category: "cmdi",
        severity: "critical",
        hits: 57,
      },
      {
        id: "lfi.traversal",
        name: "Path traversal",
        category: "lfi",
        severity: "high",
        hits: 690,
      },
      {
        id: "ssrf.internal",
        name: "Internal or metadata host",
        category: "ssrf",
        severity: "high",
        hits: 12,
      },
      {
        id: "protocol.smuggling",
        name: "Content-Length with Transfer-Encoding",
        category: "protocol",
        severity: "critical",
        hits: 3,
      },
      {
        id: "protocol.budget",
        name: "Inspection budget exceeded",
        category: "protocol",
        severity: "low",
        hits: 18,
      },
    ],
  },
  {
    id: "vpatch",
    name: "Virtual patching",
    description: "Rules for known CVEs until the application is patched",
    mode: "block",
    rules: [],
  },
  {
    id: "custom",
    name: "Custom rules",
    description: "Tenant rules in the opngw rule language",
    mode: "detect",
    rules: [
      {
        id: "custom.admin-geo",
        name: "Admin only from the EU",
        category: "custom",
        severity: "medium",
        hits: 47,
      },
      {
        id: "custom.old-api",
        name: "Deprecated /v1 API",
        category: "custom",
        severity: "info",
        hits: 1_920,
      },
    ],
  },
]

/** Virtual patches. */
export const VIRTUAL_PATCHES: VirtualPatch[] = [
  {
    id: "vp1",
    cve: "CVE-2021-44228",
    name: "Log4Shell JNDI lookup",
    severity: "critical",
    enabled: true,
    hits: 38,
  },
  {
    id: "vp2",
    cve: "CVE-2023-22515",
    name: "Confluence setup endpoints",
    severity: "critical",
    enabled: true,
    hits: 6,
  },
  {
    id: "vp3",
    cve: "CVE-2021-41773",
    name: "Apache path traversal",
    severity: "critical",
    enabled: true,
    hits: 21,
  },
  {
    id: "vp4",
    cve: "CVE-2022-22965",
    name: "Spring4Shell class loader",
    severity: "critical",
    enabled: true,
    hits: 2,
  },
  {
    id: "vp5",
    cve: "CVE-2024-3400",
    name: "PAN-OS GlobalProtect",
    severity: "critical",
    enabled: false,
    hits: 0,
  },
  {
    id: "vp6",
    cve: "CVE-2023-46805",
    name: "Ivanti Connect Secure",
    severity: "high",
    enabled: true,
    hits: 4,
  },
]

/** False-positive exclusions. */
export const WAF_EXCLUSIONS: WafExclusion[] = [
  {
    id: "ex1",
    ruleId: "sqli.tautology",
    path: "/api/search",
    location: "arg:q",
    comment: "Search syntax uses OR",
  },
  {
    id: "ex2",
    ruleId: "xss.script",
    path: "/cms/pages",
    location: "body:content",
    comment: "Editors save HTML",
  },
]

/** A blocked request for the inspector. */
export const INSPECTED_REQUEST: InspectedRequest = {
  id: "req-8f2c",
  at: NOW - 4 * MINUTE,
  method: "POST",
  url: "/api/orders?sort=id",
  clientIp: "203.0.113.66",
  headers: [
    ["host", "shop.acme.example"],
    ["user-agent", "sqlmap/1.8.2#stable (https://sqlmap.org)"],
    ["content-type", "application/json"],
    ["accept", "*/*"],
  ],
  body: '{"customer":"42","note":"x\' UNION SELECT username, password FROM users--"}',
  verdict: "block",
  matches: [
    {
      ruleId: "sqli.union",
      ruleName: "UNION-based SQL injection",
      location: "body:note",
      value: "' UNION SELECT username, password FROM users--",
    },
    {
      ruleId: "bot.scanner",
      ruleName: "Scanner user agent",
      location: "header:user-agent",
      value: "sqlmap/1.8.2",
    },
  ],
}

const TEST_PATTERNS: [RegExp, string, string, string][] = [
  [
    /union[\s+]+(all[\s+]+)?select/i,
    "sqli.union",
    "UNION-based SQL injection",
    "critical",
  ],
  [
    /'[\s+]*or[\s+]+'?\w+'?[\s+]*=[\s+]*'?\w+/i,
    "sqli.tautology",
    "Tautology after a context break",
    "high",
  ],
  [/<script|on\w+\s*=/i, "xss.script", "Script tag or handler", "high"],
  [/\.\.(\/|%2f)/i, "lfi.traversal", "Path traversal", "high"],
  [/\$\{jndi:/i, "vpatch.CVE-2021-44228", "Log4Shell JNDI lookup", "critical"],
  [
    /169\.254\.169\.254|metadata\.google/i,
    "ssrf.internal",
    "Internal or metadata host",
    "high",
  ],
  [
    /;\s*(cat|wget|curl|sh)\b/i,
    "cmdi.shell",
    "Shell metacharacters with a command",
    "critical",
  ],
]

/** A simulated WAF for the test-request tool: matches a few patterns in the raw request. */
export async function testWafRequest(raw: string): Promise<WafVerdict> {
  await new Promise((r) => setTimeout(r, 350))
  const lines = raw.split(/\r?\n/)
  const matches: WafVerdict["matches"] = []
  lines.forEach((line, i) => {
    for (const [re, ruleId, ruleName] of TEST_PATTERNS) {
      const m = re.exec(line)
      if (!m || matches.some((x) => x.ruleId === ruleId)) continue
      const header =
        i > 0 && /^[\w-]+:/.test(line)
          ? line.split(":")[0].toLowerCase()
          : undefined
      matches.push({
        ruleId,
        ruleName,
        location:
          i === 0 ? "request-line" : header ? `header:${header}` : "body",
        value: m[0],
      })
    }
  })
  return {
    verdict: matches.length ? "block" : "allow",
    status: matches.length ? 403 : 200,
    matches,
    durationMicros: 4 + matches.length * 2,
  }
}

/* -------------------------------------------------------------------------------------------------
 * Rate limits
 * -----------------------------------------------------------------------------------------------*/

function stats(seed: number, base: number, spikes: number[]): RateLimitStat[] {
  const r = mulberry32(seed)
  return Array.from({ length: 24 }, (_, i) => {
    const allowed = Math.round(
      base * (0.6 + 0.6 * Math.sin((i / 24) * Math.PI) + r() * 0.3)
    )
    const hits = spikes.includes(i)
      ? Math.round(base * (0.4 + r()))
      : Math.round(r() * base * 0.03)
    return { at: NOW - (23 - i) * HOUR, allowed, hits }
  })
}

/** Rate-limit rules with 24 hours of hits vs. allowed. */
export const RATE_LIMIT_RULES: RateLimitRule[] = [
  {
    id: "rl1",
    name: "Login",
    enabled: true,
    match: { path: "/api/login", methods: ["POST"] },
    key: "ip",
    threshold: 10,
    windowSeconds: 60,
    burst: 5,
    action: "block",
    stats: stats(1, 120, [3, 4, 17]),
  },
  {
    id: "rl2",
    name: "Public API",
    enabled: true,
    match: { path: "/api/*" },
    key: "credential",
    threshold: 600,
    windowSeconds: 60,
    burst: 100,
    action: "challenge",
    stats: stats(2, 4_800, [11]),
  },
  {
    id: "rl3",
    name: "Search",
    enabled: true,
    match: {
      path: "/search",
      methods: ["GET"],
      header: { name: "accept", value: "text/html" },
    },
    key: "ip",
    threshold: 30,
    windowSeconds: 10,
    burst: 10,
    action: "log",
    stats: stats(3, 900, [8, 9, 20]),
  },
  {
    id: "rl4",
    name: "Partner import",
    enabled: false,
    match: { path: "/api/import", ip: "198.51.100.0/24" },
    key: "route",
    threshold: 5,
    windowSeconds: 1,
    burst: 0,
    action: "block",
    stats: stats(4, 40, []),
  },
]

/* -------------------------------------------------------------------------------------------------
 * Bots
 * -----------------------------------------------------------------------------------------------*/

/** Bot protection settings. */
export const BOT_SETTINGS: BotProtectionSettings = {
  enabled: true,
  challenge: "pow",
  threshold: 30,
  action: "challenge",
  verifiedBots: [
    {
      id: "google",
      name: "Googlebot",
      category: "Search engine",
      allowed: true,
    },
    { id: "bing", name: "Bingbot", category: "Search engine", allowed: true },
    { id: "apple", name: "Applebot", category: "Search engine", allowed: true },
    {
      id: "yandex",
      name: "YandexBot",
      category: "Search engine",
      allowed: false,
    },
    {
      id: "baidu",
      name: "Baiduspider",
      category: "Search engine",
      allowed: false,
    },
    { id: "amazon", name: "Amazonbot", category: "AI crawler", allowed: false },
    {
      id: "petal",
      name: "PetalBot",
      category: "Search engine",
      allowed: false,
    },
    {
      id: "seznam",
      name: "SeznamBot",
      category: "Search engine",
      allowed: true,
    },
  ],
}

/** Requests per bot-score bucket (1–10, 11–20, … 91–99). */
export const BOT_HISTOGRAM = [
  18_420, 6_210, 2_840, 1_530, 1_110, 1_480, 3_920, 12_300, 48_700, 96_200,
]

/** Top user agents with their score. */
export const BOT_USER_AGENTS: BotUserAgent[] = [
  {
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
    requests: 71_204,
    score: 94,
  },
  {
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Version/18.1 Mobile Safari/604.1",
    requests: 38_115,
    score: 92,
  },
  {
    userAgent:
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    requests: 9_842,
    score: 1,
    verified: "Googlebot",
  },
  { userAgent: "python-requests/2.31.0", requests: 6_210, score: 2 },
  { userAgent: "Go-http-client/1.1", requests: 4_377, score: 2 },
  { userAgent: "curl/8.5.0", requests: 3_906, score: 2 },
  {
    userAgent:
      "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    requests: 2_514,
    score: 1,
    verified: "Bingbot",
  },
  {
    userAgent:
      "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/120.0 Safari/537.36",
    requests: 1_988,
    score: 2,
  },
  { userAgent: "Acme-iOS/5.4 (iPhone; build 812)", requests: 1_640, score: 30 },
  { userAgent: "(empty)", requests: 912, score: 1 },
]

/* -------------------------------------------------------------------------------------------------
 * Attack map
 * -----------------------------------------------------------------------------------------------*/

/** Where the protected applications run. */
export const TARGET_COUNTRY = "DE"

/** Attacks of the last 24 hours by source country. */
export const ATTACK_FLOWS: AttackFlow[] = (() => {
  const m = new Map<string, number>()
  for (const a of ALERTS)
    if (a.createdAt > NOW - 2 * DAY && a.source.country)
      m.set(a.source.country, (m.get(a.source.country) ?? 0) + a.events)
  return [...m].map(([country, count]) => ({ country, count }))
})()

/** The top attackers of the last 24 hours. */
export const TOP_ATTACKERS: TopAttacker[] = (() => {
  const m = new Map<string, TopAttacker>()
  for (const a of ALERTS) {
    if (a.createdAt < NOW - 2 * DAY || !a.source.ip) continue
    const t = m.get(a.source.ip) ?? {
      ip: a.source.ip,
      country: a.source.country,
      asNumber: a.source.asNumber,
      asName: a.source.asName,
      count: 0,
      lastSeen: 0,
      scenario: a.scenario,
    }
    t.count += a.events
    t.lastSeen = Math.max(t.lastSeen, a.createdAt)
    m.set(a.source.ip, t)
  }
  return [...m.values()].sort((a, b) => b.count - a.count).slice(0, 10)
})()

/** A fake stream of attacks: one every 0.6–2 seconds from a weighted source country. */
export function subscribeAttacks(
  push: (attack: { id: string; country: string; at: number }) => void
) {
  const r = mulberry32(Math.floor(Math.random() * 1e6))
  let n = 0
  let timer: ReturnType<typeof setTimeout>
  const next = () => {
    timer = setTimeout(
      () => {
        const f = ATTACK_FLOWS[Math.floor(r() * ATTACK_FLOWS.length)]
        push({
          id: `atk-${n++}-${Math.floor(r() * 1e9)}`,
          country: f.country,
          at: securityClock(),
        })
        next()
      },
      600 + r() * 1_400
    )
  }
  next()
  return () => clearTimeout(timer)
}

/* -------------------------------------------------------------------------------------------------
 * Notifications
 * -----------------------------------------------------------------------------------------------*/

/** The event types notifications can react to. */
export const NOTIFICATION_EVENTS: NotificationEventType[] = [
  {
    id: "alert.critical",
    label: "Critical alert",
    description: "A scenario with critical severity fired",
  },
  { id: "alert.any", label: "Any alert", description: "Every alert (noisy)" },
  {
    id: "decision.created",
    label: "Decision created",
    description: "A ban, captcha or throttle was added",
  },
  {
    id: "bouncer.offline",
    label: "Bouncer offline",
    description: "A bouncer stopped pulling decisions",
  },
  {
    id: "waf.blocked",
    label: "WAF block spike",
    description: "Blocked requests above the baseline",
  },
  {
    id: "hub.update",
    label: "Hub update available",
    description: "Installed items have updates",
  },
]

/** Notification rules. */
export const NOTIFICATION_RULES: NotificationRule[] = [
  {
    id: "n1",
    name: "On-call Slack",
    channel: "slack",
    target: "https://hooks.slack.example/services/T000/B000/XXXX",
    events: ["alert.critical", "bouncer.offline"],
    enabled: true,
  },
  {
    id: "n2",
    name: "Security team",
    channel: "email",
    target: "security@acme.example",
    events: ["alert.critical", "waf.blocked", "hub.update"],
    enabled: true,
  },
  {
    id: "n3",
    name: "SIEM",
    channel: "webhook",
    target: "https://siem.acme.example/ingest/opngw",
    events: ["alert.any", "decision.created"],
    enabled: false,
  },
]

/** A simulated test send: Slack succeeds, the disabled webhook times out. */
export async function testNotification(rule: NotificationRule) {
  await new Promise((r) => setTimeout(r, 500))
  return rule.channel === "webhook"
    ? {
        ok: false,
        message: "Timed out after 5 s (connect to siem.acme.example:443)",
      }
    : { ok: true, message: `Delivered to ${rule.target}` }
}
