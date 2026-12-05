"use client"

import { DownloadIcon } from "lucide-react"
import * as React from "react"

import {
  type SectionBaseProps,
  SectionHeading,
  type SectionImage,
  SectionLink,
  SectionMedia,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import { cn } from "@/lib/utils"

/** The layout of the download section. */
export type SectionAppBadgesVariant =
  "centered" | "split" | "card" | "platforms"

/** A store or download target. */
export type SectionAppStore =
  "app-store" | "google-play" | "web" | "macos" | "windows" | "linux"

/** A download link. */
export interface SectionAppBadge {
  store: SectionAppStore
  href: string
  /** E.g. "Version 3.2 · 48 MB" (`platforms`). */
  note?: string
}

/** The UI texts of the badges: the small and the large line per store. */
export interface SectionAppBadgesLabels {
  stores: Record<SectionAppStore, { top: string; name: string }>
  downloads: string
}

export const SECTION_APP_BADGES_LABELS: SectionAppBadgesLabels = {
  stores: {
    "app-store": { top: "Download on the", name: "App Store" },
    "google-play": { top: "Get it on", name: "Google Play" },
    web: { top: "Open in the", name: "Browser" },
    macos: { top: "Download for", name: "macOS" },
    windows: { top: "Download for", name: "Windows" },
    linux: { top: "Download for", name: "Linux" },
  },
  downloads: "Downloads",
}

/** The props of the download section. */
export interface SectionAppBadgesProps extends SectionBaseProps {
  variant?: SectionAppBadgesVariant
  eyebrow?: string
  title?: string
  description?: string
  badges: SectionAppBadge[]
  /** A phone screenshot or product picture (`split`, `card`). */
  image?: SectionImage
  labels?: Partial<SectionAppBadgesLabels>
}

function Glyph({ store }: { store: SectionAppStore }) {
  if (store === "app-store" || store === "macos")
    return (
      <svg viewBox="0 0 24 24" aria-hidden className="size-6 fill-current">
        <path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-1.9-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.3.8c1.4 0 2.2-1.2 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.8-1.1-2.8-4.3zM13.9 5.4c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z" />
      </svg>
    )
  if (store === "google-play")
    return (
      <svg viewBox="0 0 24 24" aria-hidden className="size-6">
        <path
          d="M4 2.5l10.3 9.5L4 21.5c-.4-.2-.6-.6-.6-1.1V3.6c0-.5.2-.9.6-1.1z"
          fill="var(--chart-2)"
        />
        <path
          d="M17.6 8.9l-3.3 3.1L4 2.5c.2-.1.5-.1.8.1l12.8 6.3z"
          fill="var(--chart-1)"
        />
        <path
          d="M17.6 15.1L4.8 21.4c-.3.2-.6.2-.8.1l10.3-9.5 3.3 3.1z"
          fill="var(--chart-5)"
        />
        <path
          d="M21 12c0 .5-.3.9-.8 1.2l-2.6 1.9-3.3-3.1 3.3-3.1 2.6 1.9c.5.3.8.7.8 1.2z"
          fill="var(--chart-3)"
        />
      </svg>
    )
  return <DownloadIcon aria-hidden className="size-6" />
}

/** One store badge, drawn in the style of the official ones. */
export function AppBadge({
  badge,
  labels,
  linkAs,
  className,
}: {
  badge: SectionAppBadge
  labels: SectionAppBadgesLabels
  linkAs?: React.ElementType
  className?: string
}) {
  const text = labels.stores[badge.store]
  return (
    <SectionLink
      href={badge.href}
      linkAs={linkAs}
      className={cn(
        "inline-flex h-12 items-center gap-2.5 rounded-xl bg-foreground px-4 text-background transition outline-none hover:opacity-90 focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className
      )}
    >
      <Glyph store={badge.store} />
      <span className="flex flex-col leading-none">
        <span className="text-[10px]">{text.top}</span>
        <span className="text-base font-semibold">{text.name}</span>
      </span>
    </SectionLink>
  )
}

/**
 * App downloads: centred store badges, a split layout with a screenshot, a card, or a list of
 * desktop platforms with versions.
 */
export function SectionAppBadges({
  id,
  variant = "centered",
  eyebrow,
  title,
  description,
  badges,
  image,
  linkAs,
  labels: custom,
  className,
}: SectionAppBadgesProps) {
  const labels = {
    ...SECTION_APP_BADGES_LABELS,
    ...custom,
    stores: { ...SECTION_APP_BADGES_LABELS.stores, ...custom?.stores },
  }
  const headingId = useSectionId("download", id)
  const row = (center: boolean) => (
    <ul className={cn("flex flex-wrap gap-3", center && "justify-center")}>
      {badges.map((badge) => (
        <li key={badge.store + badge.href}>
          <AppBadge badge={badge} labels={labels} linkAs={linkAs} />
        </li>
      ))}
    </ul>
  )
  return (
    <SectionShell
      id={id}
      labelledBy={title ? headingId : undefined}
      tone={variant === "card" ? "default" : "muted"}
      className={className}
    >
      {variant === "centered" && (
        <div className="flex flex-col items-center gap-8">
          <SectionHeading
            id={headingId}
            eyebrow={eyebrow}
            title={title}
            description={description}
          />
          {row(true)}
        </div>
      )}
      {variant === "split" && (
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-8">
            <SectionHeading
              id={headingId}
              eyebrow={eyebrow}
              title={title}
              description={description}
              align="start"
            />
            {row(false)}
          </div>
          <SectionMedia
            image={image}
            ratio="4/5"
            className="mx-auto w-full max-w-xs rounded-[2rem] border-4 shadow-2xl"
          />
        </div>
      )}
      {variant === "card" && (
        <div className="relative isolate grid items-center gap-8 overflow-hidden rounded-3xl border bg-muted/50 p-8 sm:p-12 lg:grid-cols-[3fr_2fr]">
          <div className="flex flex-col gap-8">
            <SectionHeading
              id={headingId}
              eyebrow={eyebrow}
              title={title}
              description={description}
              align="start"
            />
            {row(false)}
          </div>
          <SectionMedia image={image} ratio="1/1" className="hidden lg:block" />
        </div>
      )}
      {variant === "platforms" && (
        <div className="flex flex-col gap-10">
          <SectionHeading
            id={headingId}
            eyebrow={eyebrow}
            title={title}
            description={description}
          />
          <ul
            aria-label={labels.downloads}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {badges.map((badge) => (
              <li
                key={badge.store + badge.href}
                className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-6 text-center shadow-xs"
              >
                <AppBadge badge={badge} labels={labels} linkAs={linkAs} />
                {badge.note && (
                  <p className="text-xs text-muted-foreground">{badge.note}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </SectionShell>
  )
}
