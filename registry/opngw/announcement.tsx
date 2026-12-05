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
  /** Stable id; the newest one goes to `onSeen`. */
  id: string
  /** Heading of the item. */
  title: string
  /** What changed. */
  description: React.ReactNode
  /** `YYYY-MM-DD`. */
  date?: string
  /** A short badge, e.g. "Deployments". */
  tag?: string
  /** A screenshot or illustration. */
  media?: React.ReactNode
  /** Link to the full post (rendered with `linkAs`). */
  href?: string
}

/** The texts of the announcement pieces. */
export interface AnnouncementLabels {
  /** Accessible name of the banner's close button. */
  dismiss: string
  /** Default text of links. */
  learnMore: string
  /** Dialog title and the banner's landmark name. */
  whatsNew: string
  /** Carousel: next item. */
  next: string
  /** Carousel: previous item. */
  back: string
  /** Closes the dialog. */
  close: string
  /** Link to the full changelog (`allHref`). */
  allUpdates: string
  /** `{n}`, `{total}`. */
  progress: string
  /** Badge on the newest item in the list. */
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
  /** Same as `default`; the shared tone name. */
  neutral: "bg-muted text-foreground",
  primary: "bg-primary text-primary-foreground",
  info: "bg-info/10 text-foreground border-info/30 [&>[data-icon]]:text-info",
  success:
    "bg-success/10 text-foreground border-success/30 [&>[data-icon]]:text-success",
  warning:
    "bg-warning/15 text-foreground border-warning/30 [&>[data-icon]]:text-warning",
  danger:
    "bg-destructive/10 text-foreground border-destructive/30 [&>[data-icon]]:text-destructive",
  gradient:
    "bg-[linear-gradient(90deg,color-mix(in_oklab,var(--chart-1)_22%,transparent),color-mix(in_oklab,var(--chart-3)_22%,transparent))] text-foreground",
} as const

/**
 * A one-line announcement across the top of the page or a card: an icon, the message, an optional
 * link, optional `actions` and a dismiss button. Tones: neutral (= default), primary, info, success,
 * warning, danger, gradient. `onDismiss` hides it (the application remembers the choice); `sticky`
 * pins it to the top. The message wraps on narrow screens.
 */
export function AnnouncementBanner({
  children,
  href,
  linkLabel,
  tone = "default",
  icon: Icon = MegaphoneIcon,
  onDismiss,
  sticky = false,
  actions,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  /** The message. */
  children: React.ReactNode
  /** Adds a link after the message. */
  href?: string
  /** Text of the link; defaults to `labels.learnMore`. */
  linkLabel?: string
  /** Colour of the banner. */
  tone?: keyof typeof TONES
  /** Icon at the start. */
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  /** Adds a close button. */
  onDismiss?: () => void
  /** Stick to the top of the scroll container. */
  sticky?: boolean
  /** Buttons before the close button, e.g. "Upgrade". */
  actions?: React.ReactNode
  /** The link component, e.g. Next's `Link`. */
  linkAs?: React.ElementType
  /** Texts; defaults to `ANNOUNCEMENT_LABELS`. */
  labels?: Partial<AnnouncementLabels>
  /** Classes for the root. */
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
      <Icon data-icon className="size-4 shrink-0" aria-hidden />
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
      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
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
  locale = "en-US",
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  /** Newest first. */
  items: WhatsNewItem[]
  /** Whether the dialog is shown. */
  open: boolean
  /** Called on close and Esc. */
  onOpenChange: (open: boolean) => void
  /** Runs on close with the newest item's id. */
  onSeen?: (latestId: string) => void
  /** One item at a time with dots, or all as a scrollable list. */
  variant?: "carousel" | "list"
  /** Dialog title; defaults to `labels.whatsNew`. */
  title?: React.ReactNode
  /** The full changelog. */
  allHref?: string
  /** BCP 47 locale for the dates. */
  locale?: string
  /** The link component, e.g. Next's `Link`. */
  linkAs?: React.ElementType
  /** Texts; defaults to `ANNOUNCEMENT_LABELS`. */
  labels?: Partial<AnnouncementLabels>
  /** Classes for the dialog content. */
  className?: string
}) {
  const labels = { ...ANNOUNCEMENT_LABELS, ...custom }
  const [index, setIndex] = React.useState(0)
  const date = new Intl.DateTimeFormat(locale ?? "en-US", {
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
      <DialogContent className={cn("gap-4 sm:max-w-lg", className)}>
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
