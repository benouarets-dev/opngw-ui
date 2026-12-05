"use client"

import {
  ArrowRightIcon,
  MegaphoneIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

/** One news item of the what's-new dialog. */
export interface WhatsNewItem {
  id: string
  title: string
  description: React.ReactNode
  /** `YYYY-MM-DD`. */
  date?: string
  tag?: string
  /** A screenshot or illustration. */
  media?: React.ReactNode
  href?: string
}

/** The texts of the announcement pieces. */
export interface AnnouncementLabels {
  dismiss: string
  learnMore: string
  whatsNew: string
  next: string
  back: string
  close: string
  allUpdates: string
  /** `{n}`, `{total}`. */
  progress: string
  isNew: string
}

export const ANNOUNCEMENT_LABELS: AnnouncementLabels = {
  dismiss: "Dismiss",
  learnMore: "Learn more",
  whatsNew: "What's new",
  next: "Next",
  back: "Back",
  close: "Got it",
  allUpdates: "See all updates",
  progress: "{n} of {total}",
  isNew: "New",
}

const TONES = {
  default: "bg-muted text-foreground",
  primary: "bg-primary text-primary-foreground",
  info: "bg-info/10 text-foreground border-info/30",
  warning: "bg-warning/15 text-foreground border-warning/30",
  gradient:
    "bg-[linear-gradient(90deg,color-mix(in_oklab,var(--chart-1)_22%,transparent),color-mix(in_oklab,var(--chart-3)_22%,transparent))] text-foreground",
} as const

/**
 * A one-line announcement across the top of the page or a card: an icon, the message, an optional
 * link and a dismiss button. Tones: default, primary, info, warning, gradient. `onDismiss` hides
 * it (the application remembers the choice); `sticky` pins it to the top.
 */
export function AnnouncementBanner({
  children,
  href,
  linkLabel,
  tone = "default",
  icon: Icon = MegaphoneIcon,
  onDismiss,
  sticky = false,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  children: React.ReactNode
  href?: string
  linkLabel?: string
  tone?: keyof typeof TONES
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  onDismiss?: () => void
  sticky?: boolean
  linkAs?: React.ElementType
  labels?: Partial<AnnouncementLabels>
  className?: string
}) {
  const labels = { ...ANNOUNCEMENT_LABELS, ...custom }
  return (
    <div
      data-slot="announcement-banner"
      role="region"
      aria-label={labels.whatsNew}
      className={cn(
        "flex items-center gap-3 border-b px-4 py-2 text-sm",
        TONES[tone],
        sticky && "sticky top-0 z-30",
        className
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      <p className="min-w-0 flex-1 text-pretty">
        {children}
        {href && (
          <>
            {" "}
            <LinkAs
              href={href}
              className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
            >
              {linkLabel ?? labels.learnMore}
              <ArrowRightIcon className="size-3.5" aria-hidden />
            </LinkAs>
          </>
        )}
      </p>
      {onDismiss && (
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={labels.dismiss}
          onClick={onDismiss}
          className={cn(tone === "primary" && "hover:bg-primary-foreground/15")}
        >
          <XIcon />
        </Button>
      )}
    </div>
  )
}

/**
 * The what's-new dialog after an update. `variant="carousel"` pages through the items one at a
 * time with a picture each and dots; `variant="list"` shows them all as a scrollable list.
 * Controlled with `open`; `onSeen` runs on close with the newest item's id, so the application
 * can store what the user has seen.
 */
export function WhatsNewDialog({
  items,
  open,
  onOpenChange,
  onSeen,
  variant = "carousel",
  title,
  allHref,
  locale = "en",
  linkAs: LinkAs = "a",
  labels: custom,
}: {
  /** Newest first. */
  items: WhatsNewItem[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSeen?: (latestId: string) => void
  variant?: "carousel" | "list"
  title?: React.ReactNode
  /** The full changelog. */
  allHref?: string
  locale?: string
  linkAs?: React.ElementType
  labels?: Partial<AnnouncementLabels>
}) {
  const labels = { ...ANNOUNCEMENT_LABELS, ...custom }
  const [index, setIndex] = React.useState(0)
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  })
  const close = (next: boolean) => {
    if (!next && items[0]) onSeen?.(items[0].id)
    if (!next) setIndex(0)
    onOpenChange(next)
  }
  const item = items[index]
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="gap-4 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <SparklesIcon className="size-4 text-primary" aria-hidden />
            {title ?? labels.whatsNew}
          </DialogTitle>
          {variant === "carousel" && item && (
            <DialogDescription className="sr-only">
              {labels.progress
                .replace("{n}", String(index + 1))
                .replace("{total}", String(items.length))}
            </DialogDescription>
          )}
        </DialogHeader>
        {variant === "carousel" && item ? (
          <div className="flex flex-col gap-3" aria-live="polite">
            {item.media && (
              <div className="flex aspect-video items-center justify-center overflow-hidden rounded-lg border bg-muted">
                {item.media}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {item.tag && <Badge variant="secondary">{item.tag}</Badge>}
              {item.date && (
                <time dateTime={item.date}>
                  {date.format(Date.parse(`${item.date}T00:00:00Z`))}
                </time>
              )}
            </div>
            <h3 className="font-semibold">{item.title}</h3>
            <div className="text-sm text-muted-foreground">
              {item.description}
            </div>
            {item.href && (
              <LinkAs
                href={item.href}
                className="text-sm font-medium underline underline-offset-4"
              >
                {labels.learnMore}
              </LinkAs>
            )}
          </div>
        ) : (
          <ul className="-mx-1 flex max-h-96 flex-col divide-y overflow-y-auto px-1">
            {items.map((it, i) => (
              <li key={it.id} className="flex flex-col gap-1 py-3 first:pt-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  {i === 0 && <Badge>{labels.isNew}</Badge>}
                  {it.tag && <Badge variant="secondary">{it.tag}</Badge>}
                  {it.date && (
                    <time dateTime={it.date}>
                      {date.format(Date.parse(`${it.date}T00:00:00Z`))}
                    </time>
                  )}
                </div>
                <h3 className="text-sm font-medium">
                  {it.href ? (
                    <LinkAs href={it.href} className="hover:underline">
                      {it.title}
                    </LinkAs>
                  ) : (
                    it.title
                  )}
                </h3>
                <div className="text-sm text-muted-foreground">
                  {it.description}
                </div>
              </li>
            ))}
          </ul>
        )}
        <DialogFooter className="items-center sm:justify-between">
          {variant === "carousel" ? (
            <div className="flex items-center gap-1.5" aria-hidden>
              {items.map((it, i) => (
                <span
                  key={it.id}
                  className={cn(
                    "size-1.5 rounded-full",
                    i === index ? "bg-primary" : "bg-muted-foreground/30"
                  )}
                />
              ))}
            </div>
          ) : allHref ? (
            <LinkAs
              href={allHref}
              className="text-sm text-muted-foreground underline underline-offset-4"
            >
              {labels.allUpdates}
            </LinkAs>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            {variant === "carousel" && index > 0 && (
              <Button variant="outline" onClick={() => setIndex(index - 1)}>
                {labels.back}
              </Button>
            )}
            {variant === "carousel" && index < items.length - 1 ? (
              <Button onClick={() => setIndex(index + 1)}>{labels.next}</Button>
            ) : (
              <Button onClick={() => close(false)}>{labels.close}</Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
