"use client"

import { ArrowRightIcon, MegaphoneIcon, XIcon } from "lucide-react"
import * as React from "react"

import {
  type SectionBaseProps,
  SectionLink,
} from "@/components/opngw/section-shared"
import { cn } from "@/lib/utils"

/** The look of the announcement. */
export type SectionBannerVariant = "bar" | "gradient" | "floating" | "inline"

/** The UI texts of the banner. */
export interface SectionBannerLabels {
  announcement: string
  dismiss: string
}

export const SECTION_BANNER_LABELS: SectionBannerLabels = {
  announcement: "Announcement",
  dismiss: "Dismiss",
}

/** The props of the announcement banner. */
export interface SectionBannerProps extends SectionBaseProps {
  variant?: SectionBannerVariant
  /** A short tag before the text, e.g. "New". */
  tag?: string
  text: string
  link?: { label: string; href: string }
  /** Show a close button. */
  dismissible?: boolean
  /** Called when the banner is closed; keep it closed with `dismissed`. */
  onDismiss?: () => void
  /** Controlled: hide the banner. */
  dismissed?: boolean
  labels?: Partial<SectionBannerLabels>
}

/**
 * An announcement: a thin bar above the navigation, a gradient bar, a floating pill at the bottom
 * of the viewport, or an inline card. Optionally dismissible.
 */
export function SectionBanner({
  id,
  variant = "bar",
  tag,
  text,
  link,
  dismissible = false,
  onDismiss,
  dismissed: dismissedProp,
  linkAs,
  labels: custom,
  className,
}: SectionBannerProps) {
  const labels = { ...SECTION_BANNER_LABELS, ...custom }
  const [closed, setClosed] = React.useState(false)
  if (dismissedProp ?? closed) return null
  const close = dismissible ? (
    <button
      type="button"
      aria-label={labels.dismiss}
      onClick={() => {
        setClosed(true)
        onDismiss?.()
      }}
      className="inline-flex size-7 shrink-0 items-center justify-center rounded-md opacity-70 outline-none hover:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <XIcon aria-hidden className="size-4" />
    </button>
  ) : null
  const content = (
    <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm">
      {tag && (
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-xs font-semibold",
            variant === "gradient"
              ? "bg-white/20"
              : "bg-[var(--chart-1)] text-white"
          )}
        >
          {tag}
        </span>
      )}
      <span>{text}</span>
      {link && (
        <SectionLink
          href={link.href}
          linkAs={linkAs}
          className="inline-flex items-center gap-1 font-semibold underline-offset-4 hover:underline"
        >
          {link.label}
          <ArrowRightIcon aria-hidden className="size-3.5" />
        </SectionLink>
      )}
    </p>
  )
  if (variant === "floating")
    return (
      <aside
        id={id}
        aria-label={labels.announcement}
        className={cn(
          "fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-xl items-center gap-3 rounded-full border bg-background/95 py-2 pr-2 pl-4 shadow-lg backdrop-blur",
          className
        )}
      >
        <MegaphoneIcon
          aria-hidden
          className="size-4 shrink-0 text-[var(--chart-1)]"
        />
        <div className="flex-1">{content}</div>
        {close}
      </aside>
    )
  if (variant === "inline")
    return (
      <aside
        id={id}
        aria-label={labels.announcement}
        className={cn("w-full px-4 py-6 sm:px-6", className)}
      >
        <div className="mx-auto flex max-w-6xl items-center gap-4 rounded-2xl border bg-muted/40 p-4">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_oklab,var(--chart-1)_15%,transparent)] text-[var(--chart-1)]">
            <MegaphoneIcon aria-hidden className="size-5" />
          </span>
          <div className="flex-1 [&>p]:justify-start">{content}</div>
          {close}
        </div>
      </aside>
    )
  return (
    <aside
      id={id}
      aria-label={labels.announcement}
      className={cn(
        "relative flex w-full items-center gap-2 px-4 py-2.5",
        variant === "bar" && "bg-foreground text-background",
        variant === "gradient" &&
          "bg-[linear-gradient(90deg,var(--chart-1),var(--chart-4),var(--chart-2))] text-white",
        className
      )}
    >
      <div className="flex-1">{content}</div>
      {close}
    </aside>
  )
}
