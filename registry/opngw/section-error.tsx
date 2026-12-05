"use client"

import { WrenchIcon } from "lucide-react"
import * as React from "react"

import {
  SectionActions,
  type SectionAction,
  type SectionBaseProps,
  type SectionImage,
  type SectionLinkItem,
  SectionLink,
  SectionMedia,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** The kind of error or status page. */
export type SectionErrorVariant =
  "not-found" | "illustrated" | "maintenance" | "minimal" | "coming-soon"

/** The UI texts of the error page. */
export interface SectionErrorLabels {
  helpfulLinks: string
  email: string
  emailPlaceholder: string
  notify: string
  notified: string
}

export const SECTION_ERROR_LABELS: SectionErrorLabels = {
  helpfulLinks: "Popular pages",
  email: "Email address",
  emailPlaceholder: "you@company.com",
  notify: "Notify me",
  notified: "We will let you know.",
}

/** The props of the error or status page. */
export interface SectionErrorProps extends SectionBaseProps {
  variant?: SectionErrorVariant
  /** The status code or a short tag, e.g. "404". */
  code?: string
  title: string
  description?: string
  actions?: SectionAction[]
  /** Links to popular pages (`not-found`, `illustrated`). */
  links?: (SectionLinkItem & { description?: string })[]
  /** The picture of `illustrated`. */
  image?: SectionImage
  /** E.g. "Back at 14:00 UTC" (`maintenance`, `coming-soon`). */
  note?: string
  /** Called with the email of `coming-soon`. */
  onNotify?: (email: string) => void
  labels?: Partial<SectionErrorLabels>
}

/**
 * A 404 / error or status page: a large code with popular links, an illustrated split page, a
 * maintenance notice, a minimal one-liner, or a coming-soon page with a notify form.
 */
export function SectionError({
  id,
  variant = "not-found",
  code,
  title,
  description,
  actions,
  links = [],
  image,
  note,
  onNotify,
  linkAs,
  labels: custom,
  className,
}: SectionErrorProps) {
  const labels = { ...SECTION_ERROR_LABELS, ...custom }
  const headingId = useSectionId("error", id)
  const [sent, setSent] = React.useState(false)
  const linkList = links.length ? (
    <nav aria-label={labels.helpfulLinks} className="w-full max-w-md">
      <h2 className="mb-2 text-sm font-semibold">{labels.helpfulLinks}</h2>
      <ul className="divide-y rounded-xl border text-left">
        {links.map((link) => (
          <li key={link.href}>
            <SectionLink
              href={link.href}
              linkAs={linkAs}
              className="flex flex-col px-4 py-3 outline-none hover:bg-muted focus-visible:bg-muted"
            >
              <span className="text-sm font-medium">{link.label}</span>
              {link.description && (
                <span className="text-xs text-muted-foreground">
                  {link.description}
                </span>
              )}
            </SectionLink>
          </li>
        ))}
      </ul>
    </nav>
  ) : null
  const text = (align: "center" | "start") => (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center"
      )}
    >
      {code && (
        <p
          className={cn(
            "font-semibold tracking-tight text-[var(--chart-1)]",
            variant === "not-found" ? "text-7xl sm:text-8xl" : "text-sm"
          )}
        >
          {code}
        </p>
      )}
      <h1
        id={headingId}
        className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl"
      >
        {title}
      </h1>
      {description && (
        <p className="max-w-xl text-pretty text-muted-foreground sm:text-lg">
          {description}
        </p>
      )}
      {note && variant !== "coming-soon" && (
        <p className="rounded-full border px-3 py-1 text-sm font-medium">
          {note}
        </p>
      )}
    </div>
  )

  if (variant === "minimal")
    return (
      <SectionShell
        id={id}
        labelledBy={headingId}
        width="narrow"
        className={cn("py-24 sm:py-32", className)}
      >
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
          {code && (
            <p className="text-4xl font-semibold text-[var(--chart-1)] sm:border-r sm:pr-6">
              {code}
            </p>
          )}
          <div className="flex flex-col gap-3">
            <h1
              id={headingId}
              className="text-2xl font-semibold tracking-tight"
            >
              {title}
            </h1>
            {description && (
              <p className="text-muted-foreground">{description}</p>
            )}
            <SectionActions
              actions={actions}
              linkAs={linkAs}
              align="start"
              size="sm"
              className="justify-center sm:justify-start"
            />
          </div>
        </div>
      </SectionShell>
    )

  if (variant === "illustrated")
    return (
      <SectionShell
        id={id}
        labelledBy={headingId}
        className={cn("py-20 sm:py-28", className)}
      >
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-8">
            {text("start")}
            <SectionActions actions={actions} linkAs={linkAs} align="start" />
            {linkList}
          </div>
          <SectionMedia
            image={image}
            ratio="1/1"
            className="mx-auto w-full max-w-md"
          />
        </div>
      </SectionShell>
    )

  return (
    <SectionShell
      id={id}
      labelledBy={headingId}
      width="narrow"
      className={cn("flex min-h-[70vh] items-center py-20", className)}
    >
      <div className="flex flex-col items-center gap-8">
        {variant === "maintenance" && (
          <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-[color-mix(in_oklab,var(--chart-3)_18%,transparent)] text-[var(--chart-3)]">
            <WrenchIcon aria-hidden className="size-8" />
          </span>
        )}
        {variant === "coming-soon" && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-0 overflow-hidden"
          >
            <div className="absolute top-0 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-[var(--chart-1)] opacity-15 blur-3xl" />
          </div>
        )}
        {text("center")}
        {variant === "coming-soon" &&
          (sent ? (
            <p role="status" className="font-medium">
              {labels.notified}
            </p>
          ) : (
            <form
              className="relative flex w-full max-w-md flex-col gap-2 sm:flex-row"
              onSubmit={(event) => {
                event.preventDefault()
                onNotify?.(
                  String(new FormData(event.currentTarget).get("email") ?? "")
                )
                setSent(true)
              }}
            >
              <label htmlFor={`${headingId}-email`} className="sr-only">
                {labels.email}
              </label>
              <Input
                id={`${headingId}-email`}
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder={labels.emailPlaceholder}
                className="h-10 flex-1"
              />
              <Button type="submit" size="lg">
                {labels.notify}
              </Button>
            </form>
          ))}
        {variant === "coming-soon" && note && (
          <p className="relative text-sm text-muted-foreground">{note}</p>
        )}
        <SectionActions
          actions={actions}
          linkAs={linkAs}
          className="relative"
        />
        {variant === "not-found" && linkList}
      </div>
    </SectionShell>
  )
}
