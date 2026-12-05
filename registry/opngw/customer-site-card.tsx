"use client"

import {
  BuildingIcon,
  CarIcon,
  DoorOpenIcon,
  ExternalLinkIcon,
  KeyRoundIcon,
  MailIcon,
  MapPinIcon,
  NavigationIcon,
  PhoneIcon,
  StickyNoteIcon,
  UserIcon,
} from "lucide-react"
import * as React from "react"

import { JobStatusBadge } from "@/components/opngw/job-card"
import {
  type Address,
  type Customer,
  formatAddress,
  formatDay,
  type Job,
  JOB_STATUS_LABELS,
  type JobStatus,
  money,
  osmUrl,
} from "@/components/opngw/trades"
import { cn } from "@/lib/utils"

export { osmUrl } from "@/components/opngw/trades"
export type { Address, Customer, Job } from "@/components/opngw/trades"

/** How to get into the site: key box (Schlüsseltresor), parking, access and other notes. */
export interface SiteAccess {
  keyBox?: string
  parking?: string
  access?: string
  notes?: string
}

/** The texts of the customer site card. */
export interface CustomerSiteCardLabels {
  customer: string
  site: string
  contact: string
  call: string
  email: string
  map: string
  navigate: string
  access: string
  keyBox: string
  parking: string
  entrance: string
  notes: string
  history: string
  noHistory: string
  status: Record<JobStatus, string>
}

export const CUSTOMER_SITE_CARD_LABELS: CustomerSiteCardLabels = {
  customer: "Customer",
  site: "Site",
  contact: "Contact",
  call: "Call",
  email: "E-mail",
  map: "Open in OpenStreetMap",
  navigate: "Directions",
  access: "Access",
  keyBox: "Key box",
  parking: "Parking",
  entrance: "Entrance",
  notes: "Notes",
  history: "Job history",
  noHistory: "No earlier jobs.",
  status: JOB_STATUS_LABELS,
}

/**
 * A customer and one of their sites: contact with call and e-mail links, the site address with
 * an OpenStreetMap link and directions (address links, no map library), access notes (key box,
 * parking, entrance) and the history of jobs at the site, newest first.
 */
export function CustomerSiteCard({
  customer,
  site,
  siteName,
  access,
  jobs = [],
  onOpenJob,
  locale = "de-DE",
  currency = "EUR",
  labels: custom,
  className,
}: {
  customer: Customer
  site: Address
  /** E.g. "Rear building, 3rd floor". */
  siteName?: string
  access?: SiteAccess
  /** Jobs at this site; the history lists them newest first. */
  jobs?: Job[]
  onOpenJob?: (job: Job) => void
  locale?: string
  currency?: string
  labels?: Partial<CustomerSiteCardLabels>
  className?: string
}) {
  const labels = {
    ...CUSTOMER_SITE_CARD_LABELS,
    ...custom,
    status: { ...CUSTOMER_SITE_CARD_LABELS.status, ...custom?.status },
  }
  const history = [...jobs].sort((a, b) =>
    (b.start ?? "").localeCompare(a.start ?? "")
  )
  const directions = `https://www.openstreetmap.org/directions?route=%3B${encodeURIComponent(formatAddress(site))}`
  const accessRows: [keyof SiteAccess, React.ElementType, string][] = [
    ["keyBox", KeyRoundIcon, labels.keyBox],
    ["parking", CarIcon, labels.parking],
    ["access", DoorOpenIcon, labels.entrance],
    ["notes", StickyNoteIcon, labels.notes],
  ]
  return (
    <article
      className={cn(
        // grid-cols-1 (minmax(0, 1fr)): long, truncated job titles must not widen the card.
        "grid grid-cols-1 gap-4 rounded-xl border bg-card p-4 text-card-foreground",
        className
      )}
      aria-label={`${customer.name}, ${formatAddress(site)}`}
    >
      <section aria-label={labels.customer} className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
          <BuildingIcon className="size-5 text-muted-foreground" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{customer.name}</h3>
          {customer.number && (
            <p className="font-mono text-xs text-muted-foreground">
              {customer.number}
            </p>
          )}
          {customer.contact && (
            <p className="mt-1 flex items-center gap-1.5 text-sm">
              <UserIcon
                className="size-3.5 text-muted-foreground"
                aria-hidden
              />
              <span className="sr-only">{labels.contact}: </span>
              {customer.contact}
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            {customer.phone && (
              <a
                href={`tel:${customer.phone.replace(/\s/g, "")}`}
                className="inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-xs hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <PhoneIcon className="size-3.5" aria-hidden />
                <span className="sr-only">{labels.call}: </span>
                {customer.phone}
              </a>
            )}
            {customer.email && (
              <a
                href={`mailto:${customer.email}`}
                className="inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-xs hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <MailIcon className="size-3.5" aria-hidden />
                <span className="sr-only">{labels.email}: </span>
                {customer.email}
              </a>
            )}
          </div>
        </div>
      </section>

      <section
        aria-label={labels.site}
        className="grid gap-2 rounded-lg bg-muted/50 p-3"
      >
        <div className="flex items-start gap-2">
          <MapPinIcon
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            aria-hidden
          />
          <address className="flex-1 text-sm not-italic">
            {siteName && <span className="block font-medium">{siteName}</span>}
            {site.street}
            <br />
            {site.zip} {site.city}
          </address>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={osmUrl(site)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-7 items-center gap-1.5 rounded-md border bg-background px-2 text-xs hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <ExternalLinkIcon className="size-3.5" aria-hidden />
            {labels.map}
          </a>
          <a
            href={directions}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-7 items-center gap-1.5 rounded-md border bg-background px-2 text-xs hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <NavigationIcon className="size-3.5" aria-hidden />
            {labels.navigate}
          </a>
        </div>
        {access && accessRows.some(([k]) => access[k]) && (
          <dl
            className="grid gap-1.5 border-t pt-2 text-sm"
            aria-label={labels.access}
          >
            {accessRows.map(([key, Icon, name]) =>
              access[key] ? (
                <div key={key} className="flex items-start gap-2">
                  <dt className="flex w-24 shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                    <Icon className="size-3.5" aria-hidden />
                    {name}
                  </dt>
                  <dd className="min-w-0 flex-1">{access[key]}</dd>
                </div>
              ) : null
            )}
          </dl>
        )}
      </section>

      <section aria-label={labels.history} className="grid grid-cols-1 gap-2">
        <h4 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {labels.history}
        </h4>
        {history.length ? (
          <ol className="grid grid-cols-1 gap-1">
            {history.map((job) => {
              const body = (
                <>
                  <span className="w-20 shrink-0 text-xs text-muted-foreground tabular-nums">
                    {job.start
                      ? formatDay(job.start, locale, {
                          day: "2-digit",
                          month: "2-digit",
                          year: "2-digit",
                        })
                      : "—"}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{job.title}</span>
                  {job.budget ? (
                    <span className="hidden text-xs text-muted-foreground tabular-nums sm:inline">
                      {money(job.budget, locale, currency)}
                    </span>
                  ) : null}
                  <JobStatusBadge status={job.status} labels={labels.status} />
                </>
              )
              return (
                <li key={job.id}>
                  {onOpenJob ? (
                    <button
                      type="button"
                      onClick={() => onOpenJob(job)}
                      className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left text-sm hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      {body}
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 px-1.5 py-1 text-sm">
                      {body}
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        ) : (
          <p className="text-xs text-muted-foreground">{labels.noHistory}</p>
        )}
      </section>
    </article>
  )
}
