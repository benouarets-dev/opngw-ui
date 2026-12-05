"use client"

// Small badges shared by the security items: severity, alert status, decision type and origin,
// and a source address with its flag. Always an icon and a label next to the status colour.
import * as React from "react"
import {
  BanIcon,
  CheckCircle2Icon,
  CircleDotIcon,
  CloudIcon,
  GaugeIcon,
  InfoIcon,
  ListIcon,
  OctagonAlertIcon,
  PuzzleIcon,
  ServerIcon,
  ShieldCheckIcon,
  TriangleAlertIcon,
  UserIcon,
  XCircleIcon,
} from "lucide-react"

import { countryName, flagEmoji } from "@/components/opngw/analytics-format"
import {
  ALERT_STATUS_TONE,
  SEVERITY_TONE,
  type AlertStatus,
  type DecisionOrigin,
  type DecisionScope,
  type DecisionType,
  type SecuritySeverity,
} from "@/components/opngw/security-format"
import type { Tone } from "@/components/opngw/status-badge"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export const SEVERITY_LABELS: Record<SecuritySeverity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
  info: "Info",
}

export const ALERT_STATUS_LABELS: Record<AlertStatus, string> = {
  open: "Open",
  remediated: "Remediated",
  allowlisted: "Allowlisted",
  dismissed: "Dismissed",
}

export const DECISION_TYPE_LABELS: Record<DecisionType, string> = {
  ban: "Ban",
  captcha: "Captcha",
  throttle: "Throttle",
}

export const DECISION_SCOPE_LABELS: Record<DecisionScope, string> = {
  ip: "IP",
  range: "Range",
  country: "Country",
  as: "AS",
}

export const DECISION_ORIGIN_LABELS: Record<DecisionOrigin, string> = {
  local: "Local",
  capi: "Community",
  list: "List",
  manual: "Manual",
}

const SEVERITY_ICON = {
  critical: OctagonAlertIcon,
  high: TriangleAlertIcon,
  medium: TriangleAlertIcon,
  low: InfoIcon,
  info: InfoIcon,
} satisfies Record<SecuritySeverity, React.ElementType>

const STATUS_ICON = {
  open: CircleDotIcon,
  remediated: CheckCircle2Icon,
  allowlisted: ShieldCheckIcon,
  dismissed: XCircleIcon,
} satisfies Record<AlertStatus, React.ElementType>

const TYPE_ICON = {
  ban: BanIcon,
  captcha: PuzzleIcon,
  throttle: GaugeIcon,
} satisfies Record<DecisionType, React.ElementType>

const TYPE_TONE: Record<DecisionType, Tone> = {
  ban: "danger",
  captcha: "warning",
  throttle: "info",
}

const ORIGIN_ICON = {
  local: ServerIcon,
  capi: CloudIcon,
  list: ListIcon,
  manual: UserIcon,
} satisfies Record<DecisionOrigin, React.ElementType>

/** The icon colour of each status tone. */
export const ICON_TONE: Record<Tone, string> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
  info: "text-info",
  neutral: "text-muted-foreground",
}

/** A badge with a status tone, an icon and a label. */
export function ToneBadge({
  tone,
  icon: Icon,
  children,
  className,
}: {
  tone: Tone
  icon: React.ElementType
  children: React.ReactNode
  className?: string
}) {
  return (
    <Badge
      variant="outline"
      data-tone={tone}
      className={cn("gap-1 font-normal", className)}
    >
      <Icon className={cn("size-3.5", ICON_TONE[tone])} aria-hidden />
      {children}
    </Badge>
  )
}

/** The severity of an alert or rule as icon, label and status tone. */
export function SeverityBadge({
  severity,
  labels = SEVERITY_LABELS,
  className,
}: {
  severity: SecuritySeverity
  labels?: Record<SecuritySeverity, string>
  className?: string
}) {
  return (
    <ToneBadge
      tone={SEVERITY_TONE[severity]}
      icon={SEVERITY_ICON[severity]}
      className={className}
    >
      {labels[severity]}
    </ToneBadge>
  )
}

/** The status of an alert. */
export function AlertStatusBadge({
  status,
  labels = ALERT_STATUS_LABELS,
}: {
  status: AlertStatus
  labels?: Record<AlertStatus, string>
}) {
  return (
    <ToneBadge tone={ALERT_STATUS_TONE[status]} icon={STATUS_ICON[status]}>
      {labels[status]}
    </ToneBadge>
  )
}

/** The remediation of a decision: ban, captcha or throttle. */
export function DecisionTypeBadge({
  type,
  labels = DECISION_TYPE_LABELS,
}: {
  type: DecisionType
  labels?: Record<DecisionType, string>
}) {
  return (
    <ToneBadge tone={TYPE_TONE[type]} icon={TYPE_ICON[type]}>
      {labels[type]}
    </ToneBadge>
  )
}

/** Where a decision comes from, with the list name for lists. */
export function DecisionOriginLabel({
  origin,
  list,
  labels = DECISION_ORIGIN_LABELS,
}: {
  origin: DecisionOrigin
  list?: string
  labels?: Record<DecisionOrigin, string>
}) {
  const Icon = ORIGIN_ICON[origin]
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 text-sm">
      <Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
      <span className="truncate">
        {origin === "list" && list ? list : labels[origin]}
      </span>
    </span>
  )
}

/** An address or range with the flag and the country's name as its tooltip. */
export function SourceAddress({
  value,
  country,
  locale = "en-US",
  className,
}: {
  value: string
  country?: string
  locale?: string
  className?: string
}) {
  const name = country ? countryName(country, locale) : undefined
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-1.5", className)}>
      {country && (
        <span role="img" aria-label={name} title={name}>
          {flagEmoji(country)}
        </span>
      )}
      <span className="truncate font-mono text-xs">{value}</span>
    </span>
  )
}
