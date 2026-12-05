"use client"

import {
  ArrowLeftIcon,
  CircleAlertIcon,
  CompassIcon,
  LockIcon,
  type LucideIcon,
  RotateCwIcon,
  WrenchIcon,
} from "lucide-react"
import * as React from "react"

import { CopyButton } from "@/components/opngw/copy-button"
import { SectionError } from "@/components/opngw/section-error"
import type { SectionAction } from "@/components/opngw/section-shared"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The status of an error page. */
export type ErrorPageCode = "403" | "404" | "500" | "503"

/** Title and description of one status. */
export interface ErrorPageText {
  title: string
  description: string
}

/** The texts of the error pages. */
export interface ErrorPageLabels {
  /** Title and description per status; a partial override keeps the other statuses. */
  codes: Record<ErrorPageCode, ErrorPageText>
  back: string
  home: string
  retry: string
  requestId: string
  copyRequestId: string
  contact: string
}

export const ERROR_PAGE_LABELS: ErrorPageLabels = {
  codes: {
    "403": {
      title: "You don't have access",
      description:
        "Your role in this team does not allow this page. Ask an owner or admin for access.",
    },
    "404": {
      title: "Page not found",
      description:
        "The page does not exist or was moved. Check the address or go back.",
    },
    "500": {
      title: "Something went wrong",
      description:
        "An unexpected error happened on our side. Try again; if it keeps happening, contact support with the request id.",
    },
    "503": {
      title: "Down for maintenance",
      description:
        "We are upgrading the platform. Your deployments keep running; the console is back shortly.",
    },
  },
  back: "Go back",
  home: "Go to the dashboard",
  retry: "Try again",
  requestId: "Request id",
  copyRequestId: "Copy request id",
  contact: "Contact support",
}

const ICONS: Record<ErrorPageCode, LucideIcon> = {
  "403": LockIcon,
  "404": CompassIcon,
  "500": CircleAlertIcon,
  "503": WrenchIcon,
}

const ACCENT: Record<ErrorPageCode, string> = {
  "403": "bg-warning/15 text-warning",
  "404": "bg-muted text-muted-foreground",
  "500": "bg-destructive/10 text-destructive",
  "503": "bg-info/10 text-info",
}

/**
 * The error pages of an application: 403, 404, 500 and 503 (maintenance) with fitting texts and
 * actions. `layout="inline"` renders inside the console's content area (an icon tile, the text,
 * "Try again" / "Go back", the request id with a copy button and a support link);
 * `layout="page"` is a full page built on `SectionError` (a large code for 404/403/500, the
 * maintenance notice for 503) with popular links. Every text is a label; title and description
 * can be overridden per page.
 */
export function ErrorPage({
  code,
  layout = "inline",
  title,
  description,
  requestId,
  note,
  homeHref = "/",
  supportHref,
  onRetry,
  onBack,
  links,
  linkAs,
  labels: custom,
  className,
}: {
  /** The HTTP status the page stands for. */
  code: ErrorPageCode
  /** `inline` inside the console's content area, `page` a full page. */
  layout?: "inline" | "page"
  /** Overrides the status's title. */
  title?: string
  /** Overrides the status's description. */
  description?: string
  /** Shown with a copy button, so support can find the request (500). */
  requestId?: string
  /** E.g. "Back at 14:00 UTC" (503). */
  note?: string
  /** Target of "Go to the dashboard". */
  homeHref?: string
  /** Shows "Contact support". */
  supportHref?: string
  /** Shows "Try again" (500, 503). */
  onRetry?: () => void
  /** Shows "Go back"; defaults to `history.back()` on full pages. */
  onBack?: () => void
  /** Popular pages of the full-page 404. */
  links?: { label: string; href: string; description?: string }[]
  /** The link component, e.g. Next.js `Link`. */
  linkAs?: React.ElementType
  /** Texts; see `ERROR_PAGE_LABELS`. */
  labels?: Partial<ErrorPageLabels>
  className?: string
}) {
  const labels = {
    ...ERROR_PAGE_LABELS,
    ...custom,
    codes: { ...ERROR_PAGE_LABELS.codes, ...custom?.codes },
  }
  const titleId = React.useId()
  const text = labels.codes[code]
  const heading = title ?? text.title
  const body = description ?? text.description
  const LinkAs = linkAs ?? "a"

  if (layout === "page") {
    const actions: SectionAction[] = [
      { label: labels.home, href: homeHref },
      ...(supportHref
        ? [{ label: labels.contact, href: supportHref, kind: "ghost" as const }]
        : []),
    ]
    return (
      <div data-slot="error-page" data-code={code} className={className}>
        <SectionError
          variant={code === "503" ? "maintenance" : "not-found"}
          code={code === "503" ? undefined : code}
          title={heading}
          description={body}
          note={note}
          actions={actions}
          links={code === "404" ? links : undefined}
          linkAs={linkAs}
        />
        {requestId && (
          <p className="-mt-12 flex items-center justify-center gap-2 pb-12 text-xs text-muted-foreground">
            {labels.requestId}{" "}
            <code className="font-mono text-foreground">{requestId}</code>
            <CopyButton
              value={requestId}
              labels={{ copy: labels.copyRequestId }}
            />
          </p>
        )}
      </div>
    )
  }

  const Icon = ICONS[code]
  return (
    <section
      data-slot="error-page"
      data-code={code}
      role={code === "500" ? "alert" : undefined}
      aria-labelledby={titleId}
      className={cn(
        "flex min-h-80 flex-col items-center justify-center gap-5 rounded-xl border border-dashed px-6 py-12 text-center",
        className
      )}
    >
      <span
        className={cn(
          "inline-flex size-12 items-center justify-center rounded-xl",
          ACCENT[code]
        )}
      >
        <Icon aria-hidden className="size-6" />
      </span>
      <div className="flex max-w-md flex-col gap-1.5">
        <p className="font-mono text-xs text-muted-foreground">{code}</p>
        <h2
          id={titleId}
          className="text-xl font-semibold tracking-tight text-balance"
        >
          {heading}
        </h2>
        <p className="text-sm text-pretty text-muted-foreground">{body}</p>
        {note && (
          <p className="mx-auto mt-2 rounded-full border px-3 py-0.5 text-xs font-medium">
            {note}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {onRetry && (
          <Button size="sm" onClick={onRetry}>
            <RotateCwIcon data-icon="inline-start" />
            {labels.retry}
          </Button>
        )}
        {onBack ? (
          <Button size="sm" variant="outline" onClick={onBack}>
            <ArrowLeftIcon data-icon="inline-start" />
            {labels.back}
          </Button>
        ) : (
          <Button
            size="sm"
            variant={onRetry ? "outline" : "default"}
            nativeButton={false}
            render={<LinkAs href={homeHref} />}
          >
            {labels.home}
          </Button>
        )}
        {supportHref && (
          <Button
            size="sm"
            variant="ghost"
            nativeButton={false}
            render={<LinkAs href={supportHref} />}
          >
            {labels.contact}
          </Button>
        )}
      </div>
      {requestId && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          {labels.requestId}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
            {requestId}
          </code>
          <CopyButton
            value={requestId}
            labels={{ copy: labels.copyRequestId }}
          />
        </p>
      )}
    </section>
  )
}
