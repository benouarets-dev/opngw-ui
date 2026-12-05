"use client"

import {
  BellIcon,
  CalendarClockIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  TriangleAlertIcon,
  WrenchIcon,
} from "lucide-react"
import * as React from "react"

import { StatusBadge, type Tone } from "@/components/opngw/status-badge"
import { type UptimeDay, UptimeBars } from "@/components/opngw/uptime-bars"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** The current state of a component. */
export type ComponentStatus =
  "operational" | "degraded" | "partial" | "major" | "maintenance"

/** A component of the status page (API, console, builds). */
export interface StatusComponent {
  /** Stable id, referenced by incidents and maintenance. */
  id: string
  /** Name shown in the list. */
  name: string
  /** A line under the name. */
  description?: string
  /** The current state. */
  status: ComponentStatus
  /** Daily history for the uptime bars, oldest first. */
  days?: UptimeDay[]
}

export type IncidentStatus =
  "investigating" | "identified" | "monitoring" | "resolved"

/** An incident with its updates, newest first. */
export interface StatusIncident {
  /** Stable id. */
  id: string
  /** Short summary of the incident. */
  title: string
  /** How severe it is. */
  impact: "minor" | "major" | "critical"
  /** The latest state; `resolved` ones go to past incidents. */
  status: IncidentStatus
  /** Ids of the affected components. */
  components?: string[]
  /** Updates, newest first; `at` is an ISO timestamp. */
  updates: { at: string; status: IncidentStatus; text: string }[]
}

/** Scheduled maintenance. */
export interface StatusMaintenance {
  /** Stable id. */
  id: string
  /** What is maintained. */
  title: string
  /** ISO timestamps. */
  start: string
  /** ISO timestamp. */
  end: string
  /** Ids of the affected components. */
  components?: string[]
  /** More detail. */
  description?: string
}

/** The texts of the status page. */
export interface StatusPageLabels {
  overall: Record<"operational" | "degraded" | "outage" | "maintenance", string>
  component: Record<ComponentStatus, string>
  incident: Record<IncidentStatus, string>
  impact: Record<StatusIncident["impact"], string>
  components: string
  activeIncidents: string
  pastIncidents: string
  noIncidents: string
  maintenance: string
  scheduled: string
  affects: string
  subscribe: string
  subscribeHint: string
  email: string
  emailPlaceholder: string
  subscribed: string
  /** `{time}`. */
  updated: string
  /** Time zone suffix after times (they are shown in UTC). */
  utc?: string
  /** Shown when `onSubscribe` throws. */
  subscribeError?: string
  /** Accessible name of the loading placeholder. */
  loading?: string
}

export const STATUS_PAGE_LABELS: StatusPageLabels = {
  overall: {
    operational: "All systems operational",
    degraded: "Some systems are degraded",
    outage: "We are experiencing an outage",
    maintenance: "Maintenance in progress",
  },
  component: {
    operational: "Operational",
    degraded: "Degraded performance",
    partial: "Partial outage",
    major: "Major outage",
    maintenance: "Maintenance",
  },
  incident: {
    investigating: "Investigating",
    identified: "Identified",
    monitoring: "Monitoring",
    resolved: "Resolved",
  },
  impact: { minor: "Minor", major: "Major", critical: "Critical" },
  components: "Components",
  activeIncidents: "Active incidents",
  pastIncidents: "Past incidents",
  noIncidents: "No incidents reported.",
  maintenance: "Scheduled maintenance",
  scheduled: "Scheduled",
  affects: "Affects",
  subscribe: "Subscribe to updates",
  subscribeHint: "Get an email when we create, update or resolve an incident.",
  email: "Email address",
  emailPlaceholder: "you@company.com",
  subscribed: "Subscribed. Check your inbox to confirm.",
  updated: "Last updated {time}",
  utc: "UTC",
  subscribeError: "That did not work. Please try again.",
  loading: "Loading the system status",
}

const COMPONENT_TONE: Record<ComponentStatus, Tone> = {
  operational: "success",
  degraded: "warning",
  partial: "warning",
  major: "danger",
  maintenance: "info",
}

const INCIDENT_TONE: Record<IncidentStatus, Tone> = {
  investigating: "danger",
  identified: "warning",
  monitoring: "info",
  resolved: "success",
}

/** The overall state from the component states. */
export function overallStatus(components: StatusComponent[]) {
  if (components.some((c) => c.status === "major" || c.status === "partial"))
    return "outage" as const
  if (components.some((c) => c.status === "degraded"))
    return "degraded" as const
  if (components.some((c) => c.status === "maintenance"))
    return "maintenance" as const
  return "operational" as const
}

const BANNER = {
  operational: {
    icon: CircleCheckIcon,
    className: "border-success/30 bg-success/10 text-success",
  },
  degraded: {
    icon: TriangleAlertIcon,
    className: "border-warning/30 bg-warning/10 text-warning",
  },
  outage: {
    icon: CircleAlertIcon,
    className: "border-destructive/30 bg-destructive/10 text-destructive",
  },
  maintenance: {
    icon: WrenchIcon,
    className: "border-info/30 bg-info/10 text-info",
  },
}

/** A form for email updates about incidents. */
export function StatusSubscribe({
  onSubscribe,
  labels: custom,
  className,
}: {
  /** Receives the email address; may be async. Throwing shows `labels.subscribeError`. */
  onSubscribe: (email: string) => void | Promise<void>
  /** Texts; defaults to `STATUS_PAGE_LABELS`. */
  labels?: Partial<StatusPageLabels>
  /** Classes for the root. */
  className?: string
}) {
  const labels = { ...STATUS_PAGE_LABELS, ...custom }
  const [done, setDone] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const errorId = React.useId()
  return (
    <section
      data-slot="status-subscribe"
      className={cn("flex flex-col gap-3 rounded-xl border p-4", className)}
    >
      <div className="flex items-center gap-2">
        <BellIcon className="size-4 text-muted-foreground" aria-hidden />
        <h2 className="text-sm font-semibold">{labels.subscribe}</h2>
      </div>
      <p className="text-sm text-muted-foreground">{labels.subscribeHint}</p>
      {done ? (
        <p
          role="status"
          className="flex items-center gap-2 text-sm font-medium text-success"
        >
          <CircleCheckIcon className="size-4 shrink-0" aria-hidden />
          {labels.subscribed}
        </p>
      ) : (
        <form
          className="flex flex-col gap-2"
          onSubmit={async (event) => {
            event.preventDefault()
            const email = new FormData(event.currentTarget).get("email")
            setPending(true)
            setFailed(false)
            try {
              await onSubscribe(String(email))
              setDone(true)
            } catch {
              setFailed(true)
            } finally {
              setPending(false)
            }
          }}
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              name="email"
              type="email"
              required
              autoComplete="email"
              disabled={pending}
              aria-label={labels.email}
              aria-invalid={failed || undefined}
              aria-describedby={failed ? errorId : undefined}
              placeholder={labels.emailPlaceholder}
            />
            <Button type="submit" disabled={pending}>
              {labels.subscribe}
            </Button>
          </div>
          {failed && (
            <p
              id={errorId}
              role="alert"
              className="flex items-center gap-1.5 text-sm text-destructive"
            >
              <CircleAlertIcon className="size-4 shrink-0" aria-hidden />
              {labels.subscribeError}
            </p>
          )}
        </form>
      )}
    </section>
  )
}

/** The incidents as a timeline of updates. */
export function StatusIncidents({
  incidents,
  components = [],
  title,
  locale = "en-US",
  labels: custom,
  className,
}: {
  /** The incidents, newest first. */
  incidents: StatusIncident[]
  /** The components, to name the affected ones. */
  components?: StatusComponent[]
  /** Heading above the list. */
  title?: React.ReactNode
  /** BCP 47 locale for the times. */
  locale?: string
  /** Texts; defaults to `STATUS_PAGE_LABELS`. */
  labels?: Partial<StatusPageLabels>
  /** Classes for the root. */
  className?: string
}) {
  const labels = { ...STATUS_PAGE_LABELS, ...custom }
  const time = new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  })
  const name = (id: string) => components.find((c) => c.id === id)?.name ?? id
  return (
    <section
      data-slot="status-incidents"
      className={cn("flex flex-col gap-3", className)}
    >
      {title && <h2 className="text-sm font-semibold">{title}</h2>}
      {incidents.length === 0 ? (
        <p className="text-sm text-muted-foreground">{labels.noIncidents}</p>
      ) : (
        incidents.map((inc) => (
          <article key={inc.id} className="rounded-xl border">
            <header className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
              <h3 className="min-w-0 flex-1 font-medium">{inc.title}</h3>
              <StatusBadge
                tone={INCIDENT_TONE[inc.status]}
                pulse={inc.status !== "resolved"}
              >
                {labels.incident[inc.status]}
              </StatusBadge>
              <span className="text-xs text-muted-foreground">
                {labels.impact[inc.impact]}
              </span>
            </header>
            <ol className="flex flex-col gap-4 px-4 py-3">
              {inc.updates.map((u, i) => (
                <li key={i} className="relative grid gap-0.5 pl-5">
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-1.5 left-0 size-2 rounded-full",
                      i === 0 ? "bg-foreground" : "bg-muted-foreground/40"
                    )}
                  />
                  <p className="text-sm">
                    <span className="font-medium">
                      {labels.incident[u.status]}
                    </span>
                    {" – "}
                    {u.text}
                  </p>
                  <time
                    dateTime={u.at}
                    className="text-xs text-muted-foreground tabular-nums"
                  >
                    {time.format(Date.parse(u.at))} {labels.utc}
                  </time>
                </li>
              ))}
            </ol>
            {inc.components && inc.components.length > 0 && (
              <footer className="border-t px-4 py-2 text-xs text-muted-foreground">
                {labels.affects}: {inc.components.map(name).join(", ")}
              </footer>
            )}
          </article>
        ))
      )}
    </section>
  )
}

/**
 * A public status page: a banner with the overall state (from the components), scheduled
 * maintenance, active incidents with their update timeline, the components each with its current
 * state and 90 days of uptime bars, past incidents, and an email subscribe form. Every part is
 * optional; the pieces (`StatusIncidents`, `StatusSubscribe`) are exported for custom layouts.
 */
export function StatusPage({
  components,
  incidents = [],
  maintenances = [],
  onSubscribe,
  updatedAt,
  showUptime = true,
  loading = false,
  locale = "en-US",
  labels: custom,
  className,
}: {
  /** The components; the overall state is derived from them. */
  components: StatusComponent[]
  /** Active and resolved incidents, newest first. */
  incidents?: StatusIncident[]
  /** Scheduled maintenance windows. */
  maintenances?: StatusMaintenance[]
  /** Shows the subscribe form. */
  onSubscribe?: (email: string) => void | Promise<void>
  /** ISO timestamp of the data. */
  updatedAt?: string
  /** Shows 90 days of uptime bars per component (when it has `days`). */
  showUptime?: boolean
  /** Shows placeholders instead of the data. */
  loading?: boolean
  /** BCP 47 locale for the times. */
  locale?: string
  /** Texts; defaults to `STATUS_PAGE_LABELS`. */
  labels?: Partial<StatusPageLabels>
  /** Classes for the root. */
  className?: string
}) {
  const labels = { ...STATUS_PAGE_LABELS, ...custom }
  if (loading)
    return (
      <div
        data-slot="status-page"
        role="status"
        aria-busy
        aria-label={labels.loading}
        className={cn("flex flex-col gap-8", className)}
      >
        <Skeleton className="h-14 w-full rounded-xl" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-4 w-28" />
          <div className="divide-y rounded-xl border">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-5 w-24 rounded-full" />
                </div>
                {showUptime && <Skeleton className="h-8 w-full" />}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  const state = overallStatus(components)
  const banner = BANNER[state]
  const BannerIcon = banner.icon
  const time = new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  })
  const active = incidents.filter((i) => i.status !== "resolved")
  const past = incidents.filter((i) => i.status === "resolved")
  return (
    <div
      data-slot="status-page"
      className={cn("flex flex-col gap-8", className)}
    >
      <div
        role="status"
        className={cn(
          "flex flex-wrap items-center gap-3 rounded-xl border px-4 py-4",
          banner.className
        )}
      >
        <BannerIcon className="size-5 shrink-0" aria-hidden />
        <p className="min-w-0 flex-1 text-base font-semibold">
          {labels.overall[state]}
        </p>
        {updatedAt && (
          <span className="text-xs text-muted-foreground">
            {labels.updated.replace(
              "{time}",
              `${time.format(Date.parse(updatedAt))} ${labels.utc}`
            )}
          </span>
        )}
      </div>
      {maintenances.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold">{labels.maintenance}</h2>
          {maintenances.map((m) => (
            <article
              key={m.id}
              className="flex gap-3 rounded-xl border border-info/30 bg-info/5 p-4"
            >
              <CalendarClockIcon
                className="mt-0.5 size-4 shrink-0 text-info"
                aria-hidden
              />
              <div className="flex flex-col gap-1 text-sm">
                <h3 className="font-medium">{m.title}</h3>
                <p className="text-muted-foreground tabular-nums">
                  {labels.scheduled}:{" "}
                  <time dateTime={m.start}>
                    {time.format(Date.parse(m.start))}
                  </time>
                  {" – "}
                  <time dateTime={m.end}>
                    {time.format(Date.parse(m.end))}
                  </time>{" "}
                  {labels.utc}
                </p>
                {m.description && (
                  <p className="text-muted-foreground">{m.description}</p>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
      {active.length > 0 && (
        <StatusIncidents
          title={labels.activeIncidents}
          incidents={active}
          components={components}
          locale={locale}
          labels={labels}
        />
      )}
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">{labels.components}</h2>
        <ul className="divide-y rounded-xl border">
          {components.map((c) => (
            <li key={c.id} className="flex flex-col gap-3 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{c.name}</p>
                  {c.description && (
                    <p className="text-xs text-muted-foreground">
                      {c.description}
                    </p>
                  )}
                </div>
                <StatusBadge tone={COMPONENT_TONE[c.status]}>
                  {labels.component[c.status]}
                </StatusBadge>
              </div>
              {showUptime && c.days && (
                <UptimeBars
                  label={<span className="sr-only">{c.name}</span>}
                  days={c.days}
                  locale={locale}
                  labels={{ list: c.name }}
                />
              )}
            </li>
          ))}
        </ul>
      </section>
      {past.length > 0 && (
        <StatusIncidents
          title={labels.pastIncidents}
          incidents={past}
          components={components}
          locale={locale}
          labels={labels}
        />
      )}
      {onSubscribe && (
        <StatusSubscribe onSubscribe={onSubscribe} labels={labels} />
      )}
    </div>
  )
}
